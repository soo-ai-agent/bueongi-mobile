export const CHECKIN_GRACE_MS: number = 60_000;
export function expectedArrivalAt(
  startedAtMs: number,
  etaMinutes: number,
  graceMs: number = CHECKIN_GRACE_MS,
): number {
  const eta: number =
    Number.isFinite(etaMinutes) && etaMinutes > 0 ? etaMinutes : 0;
  return startedAtMs + eta * 60_000 + Math.max(0, graceMs);
}
export function msUntilCheckIn(expectedAtMs: number, nowMs: number): number {
  return expectedAtMs - nowMs;
}
