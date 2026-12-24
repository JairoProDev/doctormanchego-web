/** Cliente Agenda Publicadis — prioriza API local Manchego; fallback Buscadis. */

export type AgendaSlot = {
  startsAt: string;
  endsAt: string;
  label: string;
  buttonText: string;
  buttonId: string;
  serviceSlug: string;
  serviceName: string;
};

const DEFAULT_SLUG = "dr-victor-manchego";

function localAgendaBase(): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (site) return site;
  return "https://doctormanchego.publicadis.com";
}

function buscadisAgendaBase(): string {
  return (
    process.env.BUSCADIS_AGENDA_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_BUSCADIS_URL?.replace(/\/$/, "") ||
    "https://buscadis.com"
  );
}

function businessSlug(): string {
  return process.env.AGENDA_BUSINESS_SLUG?.trim() || DEFAULT_SLUG;
}

export function motivoToServiceSlug(motivo: string): string {
  const n = motivo
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  if (n.includes("ecograf")) return "ecografia";
  if (n.includes("dolor")) return "manejo-dolor";
  if (n.includes("procedimiento")) return "procedimiento";
  if (n.includes("familiar") || n.includes("consulta")) return "consulta-familiar";
  return "consulta-familiar";
}

export async function fetchAgendaSlots(opts: {
  motivo?: string;
  serviceSlug?: string;
  limit?: number;
}): Promise<AgendaSlot[]> {
  const service =
    opts.serviceSlug || (opts.motivo ? motivoToServiceSlug(opts.motivo) : "consulta-familiar");
  const limit = opts.limit ?? 3;
  const qs = `service=${encodeURIComponent(service)}&limit=${limit}&days=14`;

  try {
    const res = await fetch(`${localAgendaBase()}/api/agenda/slots?${qs}`, {
      method: "GET",
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as { slots?: AgendaSlot[] };
      if (Array.isArray(json.slots) && json.slots.length) return json.slots;
    }
  } catch (err) {
    console.error("[agenda] local slots failed", err);
  }

  try {
    const remoteUrl = `${buscadisAgendaBase()}/api/public/agenda/${encodeURIComponent(businessSlug())}/slots?${qs}`;
    const res = await fetch(remoteUrl, { method: "GET", cache: "no-store" });
    if (!res.ok) {
      console.error("[agenda] buscadis slots http", res.status);
      return [];
    }
    const json = (await res.json()) as { slots?: AgendaSlot[] };
    return Array.isArray(json.slots) ? json.slots : [];
  } catch (err) {
    console.error("[agenda] slots fetch failed", err);
    return [];
  }
}

export async function bookAgendaSlot(input: {
  motivo: string;
  startsAt: string;
  customerName: string;
  customerPhone?: string;
  notes?: string;
}): Promise<{ ok: true; appointmentId?: string } | { ok: false; error: string }> {
  const serviceSlug = motivoToServiceSlug(input.motivo);
  const body = {
    serviceSlug,
    startsAt: input.startsAt,
    customerName: input.customerName,
    customerPhone: input.customerPhone ?? null,
    channel: "wa" as const,
    notes: input.notes ?? `WhatsApp · ${input.motivo}`,
  };

  const tryBook = async (url: string) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      error?: string;
      appointment?: { id?: string };
    };
    if (!res.ok || !json.success) {
      return { ok: false as const, error: json.error || `http_${res.status}` };
    }
    return { ok: true as const, appointmentId: json.appointment?.id };
  };

  try {
    const local = await tryBook(`${localAgendaBase()}/api/agenda/book`);
    if (local.ok || local.error === "slot_unavailable") return local;
  } catch (err) {
    console.error("[agenda] local book failed", err);
  }

  try {
    return await tryBook(
      `${buscadisAgendaBase()}/api/public/agenda/${encodeURIComponent(businessSlug())}/book`,
    );
  } catch (err) {
    console.error("[agenda] book failed", err);
    return { ok: false, error: "network" };
  }
}

export function resolveSlotFromButton(
  buttonId: string | undefined,
  slots: AgendaSlot[],
): AgendaSlot | null {
  if (!buttonId) return null;
  return slots.find((s) => s.buttonId === buttonId.trim()) ?? null;
}
