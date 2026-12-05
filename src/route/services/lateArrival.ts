const LATE_ARRIVAL_WAIT_MS: number = 60_000;
const MS_PER_MINUTE: number = 60_000;

export function expectedArrivalAt(startedAtMs: number, etaMinutes: number): number {
  return startedAtMs + etaMinutes * MS_PER_MINUTE + LATE_ARRIVAL_WAIT_MS;
}
