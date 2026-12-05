const LATE_ARRIVAL_WAIT_MS: number = 60_000;
const MS_PER_MINUTE: number = 60_000;

export function expectedArrivalAt(startedAtMs: number, etaMinutes: number): number {
  let eta: number = 0;
  if (Number.isFinite(etaMinutes) && etaMinutes > 0) {
    eta = etaMinutes;
  }
  return startedAtMs + eta * MS_PER_MINUTE + LATE_ARRIVAL_WAIT_MS;
}
