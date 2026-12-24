import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAgendaAdminClient, resolveManchegoBusinessId } from "@/lib/agenda/admin-client";
import { bookAgendaSlot } from "@/lib/agenda/slots";

export const dynamic = "force-dynamic";

const BodySchema = z.object({
  serviceSlug: z.string().min(1).max(80),
  startsAt: z.string().min(1),
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().max(40).optional().nullable(),
  customerEmail: z.string().optional().nullable(),
  channel: z.enum(["wa", "web", "panel"]).optional(),
  notes: z.string().max(2000).optional().nullable(),
});

export async function POST(req: NextRequest) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "validation", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const client = getAgendaAdminClient();
  if (!client) {
    return NextResponse.json({ success: false, error: "server_config" }, { status: 500 });
  }
  const businessId = await resolveManchegoBusinessId(client);
  if (!businessId) {
    return NextResponse.json({ success: false, error: "business_not_found" }, { status: 404 });
  }

  const result = await bookAgendaSlot(client, businessId, {
    serviceSlug: parsed.data.serviceSlug,
    startsAt: parsed.data.startsAt,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    customerEmail: parsed.data.customerEmail || null,
    channel: parsed.data.channel ?? "wa",
    notes: parsed.data.notes,
  });

  if (!result.ok) {
    const status = result.error === "slot_unavailable" ? 409 : 400;
    return NextResponse.json({ success: false, error: result.error }, { status });
  }

  return NextResponse.json(
    {
      success: true,
      appointment: {
        id: result.appointment.id,
        startsAt: result.appointment.starts_at,
        endsAt: result.appointment.ends_at,
        status: result.appointment.status,
        channel: result.appointment.channel,
      },
    },
    { status: 201 },
  );
}
