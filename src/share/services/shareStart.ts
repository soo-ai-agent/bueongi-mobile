import { makeShare } from "../api/share";
import { clearActiveShare, loadActiveShare, saveActiveShare } from "../api/shareStorage";
import { ActiveShareStatus, ShareStartStatus } from "../enums/share";
import { isShareExpired } from "../lib/shareExpiry";
import { endShareSafely } from "./shareEnd";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";

const SHARE_EXPIRES_HOURS: number = 1;
const SECONDS_PER_MINUTE: number = 60;

export type ShareStartResult =
  | { status: ShareStartStatus.READY; share: CreateShareResponse }
  | { status: ShareStartStatus.EXPIRED }
  | { status: ShareStartStatus.FAILED }
  | { status: ShareStartStatus.CANCELLED };

type IsShareCancelled = () => boolean;

async function makeAndSaveShare(etaMinutes: number, isCancelled: IsShareCancelled): Promise<ShareStartResult> {
  if (isCancelled()) {
    return { status: ShareStartStatus.CANCELLED };
  }

  let share: CreateShareResponse;
  try {
    share = await makeShare(SHARE_EXPIRES_HOURS, etaMinutes * SECONDS_PER_MINUTE);
  } catch {
    return { status: ShareStartStatus.FAILED };
  }

  if (isCancelled()) {
    void endShareSafely(share);
    return { status: ShareStartStatus.CANCELLED };
  }

  await saveActiveShare(share);
  return { status: ShareStartStatus.READY, share };
}

export async function startShare(etaMinutes: number, isCancelled: IsShareCancelled): Promise<ShareStartResult> {
  const stored: ActiveShareLoad = await loadActiveShare();
  if (stored.status === ActiveShareStatus.ACTIVE) {
    return { status: ShareStartStatus.READY, share: stored.share };
  }
  return makeAndSaveShare(etaMinutes, isCancelled);
}

export async function makeLostShareAgain(
  dead: CreateShareResponse,
  etaMinutes: number,
  isCancelled: IsShareCancelled,
): Promise<ShareStartResult> {
  if (isShareExpired(dead)) {
    return { status: ShareStartStatus.EXPIRED };
  }

  await clearActiveShare();
  return makeAndSaveShare(etaMinutes, isCancelled);
}
