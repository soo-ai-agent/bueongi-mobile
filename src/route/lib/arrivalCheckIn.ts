const CHECKIN_GRACE_MS: number = 60_000;
export function expectedArrivalAt(startedAtMs: number, etaMinutes: number): number {
  const eta: number = Number.isFinite(etaMinutes) && etaMinutes > 0 ? etaMinutes : 0;
  return startedAtMs + eta * 60_000 + CHECKIN_GRACE_MS;
}
