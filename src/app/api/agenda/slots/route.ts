import { NextRequest, NextResponse } from "next/server";
import { getAgendaAdminClient, resolveManchegoBusinessId } from "@/lib/agenda/admin-client";
import { listAgendaSlots } from "@/lib/agenda/slots";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const serviceSlug =
    req.nextUrl.searchParams.get("service") || req.nextUrl.searchParams.get("serviceSlug");
  const limit = Number(req.nextUrl.searchParams.get("limit") || "3");
  const days = Number(req.nextUrl.searchParams.get("days") || "14");

  const client = getAgendaAdminClient();
  if (!client) {
    return NextResponse.json({ success: false, error: "server_config" }, { status: 500 });
  }
  const businessId = await resolveManchegoBusinessId(client);
  if (!businessId) {
    return NextResponse.json({ success: false, error: "business_not_found" }, { status: 404 });
  }

  const { slots, timezone, service } = await listAgendaSlots(client, businessId, {
    serviceSlug,
    limit: Number.isFinite(limit) ? limit : 3,
    days: Number.isFinite(days) ? days : 14,
  });

  return NextResponse.json({
    success: true,
    timezone,
    service: service
      ? { slug: service.slug, name: service.name, durationMinutes: service.duration_minutes }
      : null,
    slots,
  });
}
