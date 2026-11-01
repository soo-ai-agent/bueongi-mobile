const DISMISS_DISTANCE: number = 90;
const DISMISS_VELOCITY_PX_PER_MS: number = 0.7;

export function shouldDismissSheet(draggedDownPx: number, velocityDownPxPerMs: number): boolean {
  return draggedDownPx > DISMISS_DISTANCE || velocityDownPxPerMs > DISMISS_VELOCITY_PX_PER_MS;
}
