import { after } from "next/server";
import { tryFastPathReply } from "@/lib/agent-fast-path";
import { extractMotivo, resolveMotivoFromButton, resolveSlotLabel } from "@/lib/agent-intent";
import { fetchAgendaSlots } from "@/lib/agenda-client";
import { runAgent } from "@/lib/agent-llm";
import { notifyBooking } from "@/lib/agent-notify";
import { agentSystemPrompt } from "@/lib/agent-prompt";
import { getBooking, patchBooking } from "@/lib/booking-state";
import {
  greenApiReady,
  parseGreenIncoming,
  sendGreenApiButtons,
  sendGreenApiText,
  sendGreenApiTyping,
} from "@/lib/green-api";
import { appendThread, loadThread } from "@/lib/thread-store";
import { claimMessageOnce } from "@/lib/wa-dedupe";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function webhookAuthorized(request: Request): boolean {
  const secret = (process.env.WA_WEBHOOK_SECRET ?? "").trim();
  if (!secret) return true;
  const auth = request.headers.get("authorization");
  const url = new URL(request.url);
  return auth === `Bearer ${secret}` || url.searchParams.get("secret") === secret;
}

async function sendReply(
  chatId: string,
  text: string,
  buttons?: { buttonId: string; buttonText: string }[],
): Promise<boolean> {
  if (buttons?.length) {
    const sent = await sendGreenApiButtons(chatId, text, buttons);
    return sent.ok;
  }
  const sent = await sendGreenApiText(chatId, text);
  return sent.ok;
}

async function processInbound(inbound: {
  chatId: string;
  text: string;
  name: string;
  idMessage?: string;
  buttonId?: string;
  buttonText?: string;
}): Promise<void> {
  const t0 = Date.now();
  if (!claimMessageOnce(inbound.idMessage)) {
    console.info("[wa-webhook] skip duplicate", inbound.idMessage);
    return;
  }

  const history = loadThread(inbound.chatId);
  const userVisible = inbound.buttonText || inbound.text;

  // Enrich booking draft from free text even before fast-path
  const motivo =
    (inbound.buttonId ? resolveMotivoFromButton(inbound.buttonId) : null) ||
    extractMotivo(userVisible);
  const isAgendaSlotBtn = Boolean(inbound.buttonId?.startsWith("s:"));
  const softSlot =
    !isAgendaSlotBtn && inbound.buttonId
      ? resolveSlotLabel(inbound.buttonId) || resolveSlotLabel(userVisible)
      : !isAgendaSlotBtn
        ? resolveSlotLabel(userVisible)
        : null;
  if (motivo || softSlot) {
    patchBooking(inbound.chatId, {
      ...(motivo ? { motivo } : {}),
      ...(softSlot ? { diaPreferido: softSlot } : {}),
    });
  }

  const fast = await tryFastPathReply(inbound.text, history, inbound.name, inbound.chatId, {
    buttonId: inbound.buttonId,
    buttonText: inbound.buttonText,
  });

  let replyText: string;
  let buttons: { buttonId: string; buttonText: string }[] | undefined;
  let booking:
    | {
        nombre: string;
        motivo: string;
        diaPreferido: string;
        telefono: string;
        startsAt?: string;
        appointmentId?: string;
      }
    | undefined;

  if (fast) {
    replyText = fast.text;
    buttons = fast.buttons;
    booking = fast.bookingComplete;
    console.info("[wa-webhook] fast-path", {
      ms: Date.now() - t0,
      buttons: Boolean(buttons?.length),
      chatId: inbound.chatId,
    });
  } else {
    void sendGreenApiTyping(inbound.chatId, 3500);
    const draft = getBooking(inbound.chatId);
    const system = agentSystemPrompt({
      patientName: inbound.name,
      motivo: draft.motivo,
      diaPreferido: draft.diaPreferido,
    });
    const reply = await runAgent(system, history, userVisible);
    replyText = reply.text;
    booking = reply.booking;
    // Si el LLM aún pide día y ya tenemos motivo, ofrecer huecos reales
    if (draft.motivo && !draft.diaPreferido && !booking) {
      const slots = await fetchAgendaSlots({ motivo: draft.motivo, limit: 3 });
      if (slots.length) {
        buttons = slots.map((s) => ({ buttonId: s.buttonId, buttonText: s.buttonText }));
      }
    }
    console.info("[wa-webhook] llm", { ms: Date.now() - t0, chatId: inbound.chatId });
  }

  appendThread(inbound.chatId, userVisible, replyText);
  const ok = await sendReply(inbound.chatId, replyText, buttons);
  if (!ok) {
    console.error("[wa-webhook] send failed");
  } else {
    console.info("[wa-webhook] sent", { ms: Date.now() - t0, buttons: Boolean(buttons?.length) });
  }

  if (booking?.nombre) {
    const phone = booking.telefono || inbound.chatId.replace(/@c\.us$/, "");
    await notifyBooking({
      channel: "whatsapp",
      nombre: booking.nombre,
      motivo: booking.motivo,
      diaPreferido: booking.diaPreferido,
      telefono: phone,
    });
  }
}

export async function POST(request: Request) {
  if (!webhookAuthorized(request)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  if (!greenApiReady()) {
    return Response.json({ error: "Configure GREEN_API_INSTANCE_ID y GREEN_API_TOKEN" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  const inbound = parseGreenIncoming(body);
  if (!inbound) {
    return Response.json({ ok: true, ignored: true });
  }

  after(() => processInbound(inbound));

  return Response.json({ ok: true, accepted: true });
}

export async function GET() {
  return Response.json({
    ok: true,
    service: "manchego-wa-webhook",
    greenApi: greenApiReady(),
    hint: "Apunta el webhook de Green API a POST /api/wa-webhook",
  });
}
