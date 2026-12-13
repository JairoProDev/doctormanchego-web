import type { SupabaseClient } from '@supabase/supabase-js';
import {
  addDaysKey,
  agendaDefaultTz,
  formatSlotButtonText,
  formatSlotLabel,
  slotButtonId,
  zonedDateKey,
  zonedWallTimeToUtc,
  zonedWeekday,
} from './time';
import type {
  AgendaAppointmentRow,
  AgendaAvailabilityRow,
  AgendaExceptionRow,
  AgendaServiceRow,
  AgendaSlot,
} from './types';

function timeToMinutes(t: string): number {
  const [h, m] = t.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export async function loadAgendaContext(
  client: SupabaseClient,
  businessProfileId: string,
  serviceSlug?: string | null,
): Promise<{
  service: AgendaServiceRow;
  services: AgendaServiceRow[];
  availability: AgendaAvailabilityRow[];
  exceptions: AgendaExceptionRow[];
  timezone: string;
} | null> {
  const { data: services, error: sErr } = await client
    .from('agenda_services')
    .select('id,business_profile_id,slug,name,duration_minutes,buffer_minutes,is_active,sort_order')
    .eq('business_profile_id', businessProfileId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (sErr || !services?.length) return null;

  const typed = services as AgendaServiceRow[];
  const service =
    (serviceSlug
      ? typed.find((s) => s.slug === serviceSlug)
      : typed[0]) ?? typed[0];

  if (!service) return null;

  const { data: availability } = await client
    .from('agenda_availability')
    .select('id,business_profile_id,weekday,start_time,end_time,timezone')
    .eq('business_profile_id', businessProfileId);

  const avail = (availability ?? []) as AgendaAvailabilityRow[];
  const timezone = avail[0]?.timezone || agendaDefaultTz();

  const todayKey = zonedDateKey(new Date(), timezone);
  const horizonKey = addDaysKey(todayKey, 21);

  const { data: exceptions } = await client
    .from('agenda_exceptions')
    .select('id,business_profile_id,day,is_closed,start_time,end_time,note')
    .eq('business_profile_id', businessProfileId)
    .gte('day', todayKey)
    .lte('day', horizonKey);

  return {
    service,
    services: typed,
    availability: avail,
    exceptions: (exceptions ?? []) as AgendaExceptionRow[],
    timezone,
  };
}

export async function listAgendaSlots(
  client: SupabaseClient,
  businessProfileId: string,
  opts?: {
    serviceSlug?: string | null;
    limit?: number;
    days?: number;
    now?: Date;
  },
): Promise<{ slots: AgendaSlot[]; timezone: string; service: AgendaServiceRow | null }> {
  const limit = Math.min(Math.max(opts?.limit ?? 3, 1), 24);
  const days = Math.min(Math.max(opts?.days ?? 14, 1), 60);
  const now = opts?.now ?? new Date();

  const ctx = await loadAgendaContext(client, businessProfileId, opts?.serviceSlug);
  if (!ctx) return { slots: [], timezone: agendaDefaultTz(), service: null };

  const { service, availability, exceptions, timezone } = ctx;
  const stepMin = service.duration_minutes + service.buffer_minutes;
  const durationMs = service.duration_minutes * 60_000;
  const todayKey = zonedDateKey(now, timezone);

  const rangeEnd = zonedWallTimeToUtc(addDaysKey(todayKey, days), '23:59', timezone);
  const { data: appointments } = await client
    .from('agenda_appointments')
    .select('id,business_profile_id,service_id,customer_name,customer_phone,starts_at,ends_at,status,channel')
    .eq('business_profile_id', businessProfileId)
    .in('status', ['requested', 'confirmed'])
    .gte('starts_at', now.toISOString())
    .lte('starts_at', rangeEnd.toISOString());

  const busy = ((appointments ?? []) as AgendaAppointmentRow[]).map((a) => ({
    start: new Date(a.starts_at).getTime(),
    end: new Date(a.ends_at).getTime(),
  }));

  const exceptionByDay = new Map(exceptions.map((e) => [String(e.day).slice(0, 10), e]));
  const slots: AgendaSlot[] = [];

  for (let i = 0; i < days && slots.length < limit; i++) {
    const dateKey = addDaysKey(todayKey, i);
    const noon = zonedWallTimeToUtc(dateKey, '12:00', timezone);
    const weekday = zonedWeekday(noon, timezone);
    const ex = exceptionByDay.get(dateKey);

    let windows: { start: string; end: string }[] = [];
    if (ex?.is_closed) {
      windows = [];
    } else if (ex && !ex.is_closed && ex.start_time && ex.end_time) {
      windows = [{ start: ex.start_time, end: ex.end_time }];
    } else {
      windows = availability
        .filter((a) => a.weekday === weekday)
        .map((a) => ({ start: a.start_time, end: a.end_time }));
    }

    for (const win of windows) {
      const startMin = timeToMinutes(win.start);
      const endMin = timeToMinutes(win.end);
      for (let m = startMin; m + service.duration_minutes <= endMin; m += stepMin) {
        const hh = String(Math.floor(m / 60)).padStart(2, '0');
        const mm = String(m % 60).padStart(2, '0');
        const startsAt = zonedWallTimeToUtc(dateKey, `${hh}:${mm}`, timezone);
        if (startsAt.getTime() < now.getTime() + 5 * 60_000) continue;
        const endsAt = new Date(startsAt.getTime() + durationMs);
        const s = startsAt.getTime();
        const e = endsAt.getTime();
        if (busy.some((b) => overlaps(s, e, b.start, b.end))) continue;

        slots.push({
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          label: formatSlotLabel(startsAt, timezone, now),
          buttonText: formatSlotButtonText(startsAt, timezone, now),
          buttonId: slotButtonId(startsAt, timezone),
          serviceSlug: service.slug,
          serviceName: service.name,
        });
        if (slots.length >= limit) break;
      }
      if (slots.length >= limit) break;
    }
  }

  return { slots, timezone, service };
}

export async function bookAgendaSlot(
  client: SupabaseClient,
  businessProfileId: string,
  input: {
    serviceSlug: string;
    startsAt: string;
    customerName: string;
    customerPhone?: string | null;
    customerEmail?: string | null;
    channel?: 'wa' | 'web' | 'panel';
    notes?: string | null;
  },
): Promise<{ ok: true; appointment: AgendaAppointmentRow } | { ok: false; error: string }> {
  const ctx = await loadAgendaContext(client, businessProfileId, input.serviceSlug);
  if (!ctx) return { ok: false, error: 'agenda_not_configured' };

  const startsAt = new Date(input.startsAt);
  if (Number.isNaN(startsAt.getTime())) return { ok: false, error: 'invalid_starts_at' };

  const endsAt = new Date(startsAt.getTime() + ctx.service.duration_minutes * 60_000);
  const name = input.customerName.trim();
  if (!name) return { ok: false, error: 'customer_name_required' };

  // Revalidar que el hueco sigue libre
  const { slots } = await listAgendaSlots(client, businessProfileId, {
    serviceSlug: input.serviceSlug,
    limit: 48,
    days: 21,
  });
  const stillOpen = slots.some(
    (s) => Math.abs(new Date(s.startsAt).getTime() - startsAt.getTime()) < 60_000,
  );
  if (!stillOpen) return { ok: false, error: 'slot_unavailable' };

  const { data, error } = await client
    .from('agenda_appointments')
    .insert({
      business_profile_id: businessProfileId,
      service_id: ctx.service.id,
      customer_name: name,
      customer_phone: input.customerPhone?.trim() || null,
      customer_email: input.customerEmail?.trim() || null,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: 'requested',
      channel: input.channel ?? 'web',
      notes: input.notes?.trim() || null,
      metadata: { service_slug: ctx.service.slug, service_name: ctx.service.name },
    })
    .select(
      'id,business_profile_id,service_id,customer_name,customer_phone,starts_at,ends_at,status,channel',
    )
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || 'insert_failed' };
  }

  return { ok: true, appointment: data as AgendaAppointmentRow };
}
