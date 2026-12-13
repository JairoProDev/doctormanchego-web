import type { ChatTurn } from "./agent-llm";
import {
  extractMotivo,
  isGreetingOnly,
  resolveMotivoFromButton,
  resolveSlotLabel,
  wantsAppointment,
  type MotivoCita,
} from "./agent-intent";
import {
  bookAgendaSlot,
  fetchAgendaSlots,
  type AgendaSlot,
} from "./agenda-client";
import { getBooking, patchBooking, clearBooking, type BookingDraft } from "./booking-state";
import type { GreenReplyButton } from "./green-api";

export type FastPathResult = {
  text: string;
  buttons?: GreenReplyButton[];
  bookingComplete?: {
    nombre: string;
    motivo: string;
    diaPreferido: string;
    telefono: string;
    startsAt?: string;
    appointmentId?: string;
  };
};

const MOTIVO_BUTTONS: GreenReplyButton[] = [
  { buttonId: "motivo_eco", buttonText: "Ecografía" },
  { buttonId: "motivo_dolor", buttonText: "Manejo del dolor" },
  { buttonId: "motivo_familiar", buttonText: "Consulta familiar" },
];

function greetName(patientName: string): string {
  const firstName = patientName.split(/\s+/)[0] || "";
  if (firstName && firstName.toLowerCase() !== "paciente") {
    return `¡Hola, ${firstName}!`;
  }
  return "¡Hola!";
}

function confirmText(draft: BookingDraft, name: string, slotLabel: string): string {
  return [
    `Perfecto${name ? `, ${name.split(/\s+/)[0]}` : ""}. Dejo pedida tu cita de *${draft.motivo}* para *${slotLabel}*.`,
    "Recepción te confirma en breve. Consultorio: Av. Túpac Amaru D2A, 2.º piso (Vithamed), Wanchaq. Lun–vie 17:00–22:00.",
  ].join("\n\n");
}

function slotsToButtons(slots: AgendaSlot[]): GreenReplyButton[] {
  return slots.slice(0, 3).map((s) => ({
    buttonId: s.buttonId,
    buttonText: s.buttonText,
  }));
}

async function offerRealSlots(
  draft: BookingDraft,
  greet: string,
  historyLen: number,
  userText: string,
): Promise<FastPathResult> {
  const slots = draft.motivo ? await fetchAgendaSlots({ motivo: draft.motivo, limit: 3 }) : [];
  if (!slots.length) {
    return {
      text: [
        draft.motivo
          ? `Anotado: *${draft.motivo}*.`
          : `${greet} Con gusto te ayudo a agendar.`,
        "Ahora mismo no veo huecos libres en la agenda. Escribe un día/hora (lun–vie 17:00–22:00) y lo pedimos a recepción.",
      ].join("\n\n"),
    };
  }
  return {
    text: [
      historyLen === 0 || wantsAppointment(userText)
        ? `${greet} Listo: agendamos *${draft.motivo}*.`
        : `Anotado: *${draft.motivo}*.`,
      "Elige un horario real (o escribe otro día/hora):",
    ].join("\n\n"),
    buttons: slotsToButtons(slots),
  };
}

/** Respuestas locales + botones WA (sin LLM) cuando el flujo de cita es claro. */
export async function tryFastPathReply(
  userText: string,
  history: ChatTurn[],
  patientName: string,
  chatId: string,
  opts?: { buttonId?: string; buttonText?: string },
): Promise<FastPathResult | null> {
  const text = (opts?.buttonText || userText).trim();
  if (!text || text.length > 400) return null;

  const greet = greetName(patientName);
  let draft = getBooking(chatId);

  const fromBtnMotivo = opts?.buttonId
    ? resolveMotivoFromButton(opts.buttonId)
    : resolveMotivoFromButton(text);
  const fromTextMotivo = extractMotivo(text);
  const motivo = fromBtnMotivo || fromTextMotivo || draft.motivo;

  // Slot real desde botón Agenda (s:YYYYMMDDHHmm)
  let pickedSlot: AgendaSlot | null = null;
  if (opts?.buttonId?.startsWith("s:") && motivo) {
    const slots = await fetchAgendaSlots({ motivo, limit: 24 });
    pickedSlot = slots.find((s) => s.buttonId === opts.buttonId) ?? null;
  }

  const softSlot =
    !pickedSlot && opts?.buttonId && !opts.buttonId.startsWith("s:")
      ? resolveSlotLabel(opts.buttonId) || resolveSlotLabel(text)
      : !pickedSlot
        ? resolveSlotLabel(text)
        : null;

  if (motivo || pickedSlot || softSlot) {
    draft = patchBooking(chatId, {
      ...(motivo ? { motivo } : {}),
      ...(pickedSlot
        ? {
            diaPreferido: pickedSlot.label,
            startsAt: pickedSlot.startsAt,
            serviceSlug: pickedSlot.serviceSlug,
          }
        : softSlot
          ? { diaPreferido: softSlot, startsAt: undefined }
          : {}),
    });
  }

  // Cita con hueco real → book + confirmar
  if (draft.motivo && draft.startsAt) {
    const booked = await bookAgendaSlot({
      motivo: draft.motivo,
      startsAt: draft.startsAt,
      customerName: patientName,
      customerPhone: chatId.replace(/@c\.us$/, ""),
    });
    const slotLabel = draft.diaPreferido || draft.startsAt;
    const reply = booked.ok
      ? confirmText(draft, patientName, slotLabel)
      : [
          `Quise reservar *${slotLabel}* para *${draft.motivo}*, pero ese hueco ya no está libre.`,
          "Elige otro horario:",
        ].join("\n\n");

    if (!booked.ok) {
      clearBooking(chatId);
      patchBooking(chatId, { motivo: draft.motivo });
      const retry = await offerRealSlots(getBooking(chatId), greet, history.length, userText);
      return { text: reply + "\n\n" + retry.text.split("\n\n").slice(1).join("\n\n"), buttons: retry.buttons };
    }

    const bookingComplete = {
      nombre: patientName,
      motivo: draft.motivo,
      diaPreferido: slotLabel,
      telefono: chatId.replace(/@c\.us$/, ""),
      startsAt: draft.startsAt,
      appointmentId: booked.appointmentId,
    };
    clearBooking(chatId);
    return { text: reply, bookingComplete };
  }

  // Soft day preference (texto libre) sin ISO → confirmación sin book duro
  if (draft.motivo && draft.diaPreferido && !draft.startsAt) {
    const reply = confirmText(draft, patientName, draft.diaPreferido);
    const bookingComplete = {
      nombre: patientName,
      motivo: draft.motivo,
      diaPreferido: draft.diaPreferido,
      telefono: chatId.replace(/@c\.us$/, ""),
    };
    clearBooking(chatId);
    return { text: reply, bookingComplete };
  }

  // Tiene motivo, falta horario → huecos reales
  if (draft.motivo && !draft.diaPreferido) {
    if (wantsAppointment(text) || fromTextMotivo || fromBtnMotivo || history.length === 0 || opts?.buttonId) {
      return offerRealSlots(draft, greet, history.length, userText);
    }
  }

  if (history.length === 0 && wantsAppointment(text) && !draft.motivo) {
    return {
      text: [
        `${greet} Con gusto te ayudo a agendar.`,
        "¿Para qué servicio? Toca una opción o escribe el motivo.",
      ].join("\n\n"),
      buttons: MOTIVO_BUTTONS,
    };
  }

  if (history.length === 0 && isGreetingOnly(text)) {
    return {
      text: `${greet} ¿En qué te ayudo? Si quieres cita, elige el servicio:`,
      buttons: MOTIVO_BUTTONS,
    };
  }

  if (opts?.buttonId?.startsWith("motivo_") && draft.motivo && !draft.diaPreferido) {
    return offerRealSlots(draft, greet, history.length, userText);
  }

  return null;
}

export function motivoLabel(m: MotivoCita): string {
  return m;
}
