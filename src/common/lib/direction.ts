const FULL_TURN_DEGREES: number = 360;
const MINIMUM_TURN_DEGREES: number = 2;

export function pickDirectionDegrees(previousDegrees: number, compassDegrees: number): number {
  const nextDegrees: number = Math.round(compassDegrees) % FULL_TURN_DEGREES;
  const turnDegrees: number = Math.abs(nextDegrees - previousDegrees);
  const shortestTurnDegrees: number = Math.min(turnDegrees, FULL_TURN_DEGREES - turnDegrees);
  const isSmallTurn: boolean = shortestTurnDegrees < MINIMUM_TURN_DEGREES;
  if (isSmallTurn) {
    return previousDegrees;
  }
  return nextDegrees;
}
