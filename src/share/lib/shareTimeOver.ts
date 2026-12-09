import type { CreateShareResponse } from "../types/share";

export function isShareTimeOver(
  share: Pick<CreateShareResponse, "endsAt">, nowMilliseconds: number = Date.now()
): boolean {
  if (!share.endsAt) {
    return false;
  }

  const endsAtMilliseconds: number = Date.parse(share.endsAt);
  return Number.isFinite(endsAtMilliseconds) && endsAtMilliseconds <= nowMilliseconds;
}
