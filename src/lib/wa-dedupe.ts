/** Evita responder 2 veces el mismo webhook (Green reintenta cada ~60s si no vio 200 a tiempo). */
const seen = new Map<string, number>();
const TTL_MS = 15 * 60 * 1000;

export function claimMessageOnce(messageId: string | undefined): boolean {
  if (!messageId) return true;
  const now = Date.now();
  for (const [k, t] of seen) {
    if (now - t > TTL_MS) seen.delete(k);
  }
  if (seen.has(messageId)) return false;
  seen.set(messageId, now);
  return true;
}
