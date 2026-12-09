import type { CreateShareResponse } from "../types/share";

export function isShareTimeOver(share: Pick<CreateShareResponse, "endsAt">, nowMs: number = Date.now()): boolean {
  if (!share.endsAt) {
    return false;
  }

  const endsAtMs: number = Date.parse(share.endsAt);
  return Number.isFinite(endsAtMs) && endsAtMs <= nowMs;
}
