import type { CreateShareResponse } from "../types/share";

export function isShareExpired(share: Pick<CreateShareResponse, "expiresAt">, nowMs: number = Date.now()): boolean {
  if (!share.expiresAt) {
    return false;
  }

  const expiresAtMs: number = Date.parse(share.expiresAt);
  return Number.isFinite(expiresAtMs) && expiresAtMs <= nowMs;
}
