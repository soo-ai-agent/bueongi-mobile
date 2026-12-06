import { createShare } from "../api/share";
import { clearActiveShare, loadActiveShare, saveActiveShare } from "../api/shareStorage";
import { ActiveShareStatus, ShareIssueStatus } from "../enums/share";
import { isShareExpired } from "../lib/shareExpiry";
import { endShareOrLeaveItToServerExpiry } from "./shareEnd";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";

const SHARE_EXPIRES_HOURS: number = 1;
const SECONDS_PER_MINUTE: number = 60;

export type ShareIssue =
  | { status: ShareIssueStatus.READY; share: CreateShareResponse }
  | { status: ShareIssueStatus.EXPIRED }
  | { status: ShareIssueStatus.FAILED }
  | { status: ShareIssueStatus.CANCELLED };

export type IsShareCancelled = () => boolean;

async function issueAndSaveShare(etaMinutes: number, isCancelled: IsShareCancelled): Promise<ShareIssue> {
  if (isCancelled()) {
    return { status: ShareIssueStatus.CANCELLED };
  }
  let share: CreateShareResponse;
  try {
    share = await createShare(SHARE_EXPIRES_HOURS, etaMinutes * SECONDS_PER_MINUTE);
  } catch {
    return { status: ShareIssueStatus.FAILED };
  }
  if (isCancelled()) {
    void endShareOrLeaveItToServerExpiry(share);
    return { status: ShareIssueStatus.CANCELLED };
  }
  await saveActiveShare(share);
  return { status: ShareIssueStatus.READY, share };
}

export async function startShare(etaMinutes: number, isCancelled: IsShareCancelled): Promise<ShareIssue> {
  const stored: ActiveShareLoad = await loadActiveShare();
  if (stored.status === ActiveShareStatus.ACTIVE) {
    return { status: ShareIssueStatus.READY, share: stored.share };
  }
  return issueAndSaveShare(etaMinutes, isCancelled);
}

export async function reissueLostShare(
  dead: CreateShareResponse,
  etaMinutes: number,
  isCancelled: IsShareCancelled,
): Promise<ShareIssue> {
  if (isShareExpired(dead)) {
    return { status: ShareIssueStatus.EXPIRED };
  }
  await clearActiveShare();
  return issueAndSaveShare(etaMinutes, isCancelled);
}
