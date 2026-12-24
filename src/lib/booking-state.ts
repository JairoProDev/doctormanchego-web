import type { MotivoCita } from "./agent-intent";

export type BookingDraft = {
  motivo?: MotivoCita;
  diaPreferido?: string;
  /** ISO del hueco real (Agenda Publicadis). */
  startsAt?: string;
  serviceSlug?: string;
  updatedAt: number;
};

const store = new Map<string, BookingDraft>();
const TTL_MS = 6 * 60 * 60 * 1000;

function purge(): void {
  const now = Date.now();
  for (const [k, v] of store) {
    if (now - v.updatedAt > TTL_MS) store.delete(k);
  }
}

export function getBooking(chatId: string): BookingDraft {
  purge();
  return store.get(chatId) ?? { updatedAt: Date.now() };
}

export function patchBooking(
  chatId: string,
  patch: Partial<Omit<BookingDraft, "updatedAt">>,
): BookingDraft {
  const prev = getBooking(chatId);
  const next: BookingDraft = { ...prev, ...patch, updatedAt: Date.now() };
  store.set(chatId, next);
  return next;
}

export function clearBooking(chatId: string): void {
  store.delete(chatId);
}
