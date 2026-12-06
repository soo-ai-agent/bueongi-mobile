const FULL_TURN_DEGREES: number = 360;
const MIN_TURN_DEGREES: number = 2;

export function pickDirectionDegrees(previousDegrees: number, headingDegrees: number): number {
  const nextDegrees: number = Math.round(headingDegrees) % FULL_TURN_DEGREES;
  const turn: number = Math.abs(nextDegrees - previousDegrees);
  if (Math.min(turn, FULL_TURN_DEGREES - turn) < MIN_TURN_DEGREES) {
    return previousDegrees;
  }
  return nextDegrees;
}
