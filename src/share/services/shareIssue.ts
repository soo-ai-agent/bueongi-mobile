import { createShare } from "../api/share";
import { clearActiveShare } from "../api/shareStorage";
import { ShareStatus } from "../enums/share";
import { isShareExpired } from "../lib/shareExpiry";
import type { CreateShareResponse } from "../types/share";

const SHARE_EXPIRES_HOURS: number = 1;
const SECONDS_PER_MINUTE: number = 60;

export type ShareReissue =
  | { status: ShareStatus.OK; share: CreateShareResponse }
  | { status: ShareStatus.EXPIRED }
  | { status: ShareStatus.FAILED };

export function issueShare(etaMinutes: number): Promise<CreateShareResponse> {
  return createShare(SHARE_EXPIRES_HOURS, etaMinutes * SECONDS_PER_MINUTE);
}

export async function reissueLostShare(dead: CreateShareResponse, etaMinutes: number): Promise<ShareReissue> {
  if (isShareExpired(dead)) {
    return { status: ShareStatus.EXPIRED };
  }
  await clearActiveShare();
  try {
    const share: CreateShareResponse = await issueShare(etaMinutes);
    return { status: ShareStatus.OK, share };
  } catch {
    return { status: ShareStatus.FAILED };
  }
}
