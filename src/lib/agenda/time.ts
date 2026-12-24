/** Helpers de zona horaria para Agenda (default America/Lima). */

const DEFAULT_TZ = 'America/Lima';

export function agendaDefaultTz(): string {
  return DEFAULT_TZ;
}

/** YYYY-MM-DD en la zona dada. */
export function zonedDateKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** weekday 0=dom … 6=sáb en la zona. */
export function zonedWeekday(date: Date, timeZone: string): number {
  const day = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date);
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[day] ?? date.getUTCDay();
}

/** HH:mm en la zona. */
export function zonedHm(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Interpreta YYYY-MM-DD + HH:mm(:ss) en `timeZone` → Date UTC.
 * Usa offset real vía Intl (incluye DST si aplica).
 */
export function zonedWallTimeToUtc(
  dateKey: string,
  timeHm: string,
  timeZone: string,
): Date {
  const hm = timeHm.length >= 5 ? timeHm.slice(0, 5) : timeHm;
  const [y, mo, d] = dateKey.split('-').map(Number);
  const [hh, mm] = hm.split(':').map(Number);
  // Estimación inicial en UTC; corregir con offset local
  let guess = Date.UTC(y, mo - 1, d, hh, mm, 0);
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date(guess));
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    const diff = asUtc - guess;
    const wanted = Date.UTC(y, mo - 1, d, hh, mm, 0);
    guess = wanted - diff;
  }
  return new Date(guess);
}

export function addDaysKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatSlotLabel(startsAt: Date, timeZone: string, now = new Date()): string {
  const startKey = zonedDateKey(startsAt, timeZone);
  const todayKey = zonedDateKey(now, timeZone);
  const tomorrowKey = addDaysKey(todayKey, 1);
  const hm = zonedHm(startsAt, timeZone);
  if (startKey === todayKey) return `Hoy ${hm}`;
  if (startKey === tomorrowKey) return `Mañana ${hm}`;
  const weekday = new Intl.DateTimeFormat('es-PE', { timeZone, weekday: 'short' }).format(startsAt);
  const dayNum = new Intl.DateTimeFormat('es-PE', { timeZone, day: 'numeric' }).format(startsAt);
  return `${weekday} ${dayNum} ${hm}`;
}

/** Texto corto para botones Green API (máx ~20 chars). */
export function formatSlotButtonText(startsAt: Date, timeZone: string, now = new Date()): string {
  const label = formatSlotLabel(startsAt, timeZone, now);
  return label.length <= 20 ? label : label.slice(0, 20);
}

/** buttonId compacto: s:YYYYMMDDHHmm */
export function slotButtonId(startsAt: Date, timeZone: string): string {
  const key = zonedDateKey(startsAt, timeZone).replace(/-/g, '');
  const hm = zonedHm(startsAt, timeZone).replace(':', '');
  return `s:${key}${hm}`;
}

export function parseSlotButtonId(
  buttonId: string,
  timeZone: string,
): Date | null {
  const m = /^s:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/i.exec(buttonId.trim());
  if (!m) return null;
  const dateKey = `${m[1]}-${m[2]}-${m[3]}`;
  const hm = `${m[4]}:${m[5]}`;
  return zonedWallTimeToUtc(dateKey, hm, timeZone);
}
