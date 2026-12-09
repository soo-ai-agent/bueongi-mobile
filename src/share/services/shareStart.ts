import { makeShare } from "../api/share";
import { clearActiveShare, loadActiveShare, saveActiveShare } from "../api/shareStorage";
import { ActiveShareStatus, ShareStartStatus } from "../enums/share";
import { isShareTimeOver } from "../lib/shareTimeOver";
import { endShareSafely } from "./shareEnd";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";

const SHARE_LASTS_HOURS: number = 1;
const SECONDS_PER_MINUTE: number = 60;

export type ShareStartResult =
  | { status: ShareStartStatus.READY; share: CreateShareResponse }
  | { status: ShareStartStatus.TIME_OVER }
  | { status: ShareStartStatus.FAILED }
  | { status: ShareStartStatus.CANCELLED };

type IsShareCancelled = () => boolean;

async function makeAndSaveShare(routeMinutes: number, isCancelled: IsShareCancelled): Promise<ShareStartResult> {
  if (isCancelled()) {
    return { status: ShareStartStatus.CANCELLED };
  }

  let share: CreateShareResponse;
  try {
    share = await makeShare(SHARE_LASTS_HOURS, routeMinutes * SECONDS_PER_MINUTE);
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

export async function startShare(routeMinutes: number, isCancelled: IsShareCancelled): Promise<ShareStartResult> {
  const stored: ActiveShareLoad = await loadActiveShare();
  if (stored.status === ActiveShareStatus.ACTIVE) {
    return { status: ShareStartStatus.READY, share: stored.share };
  }
  return makeAndSaveShare(routeMinutes, isCancelled);
}

export async function makeLostShareAgain(
  dead: CreateShareResponse,
  routeMinutes: number,
  isCancelled: IsShareCancelled,
): Promise<ShareStartResult> {
  if (isShareTimeOver(dead)) {
    return { status: ShareStartStatus.TIME_OVER };
  }

  await clearActiveShare();
  return makeAndSaveShare(routeMinutes, isCancelled);
}
