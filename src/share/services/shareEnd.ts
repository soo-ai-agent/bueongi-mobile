import { endShare, ShareRejectedError } from "../api/share";
import type { CreateShareResponse } from "../types/share";

export const END_SHARE_MAX_ATTEMPTS: number = 3;
export const END_SHARE_RETRY_MS: number = 3000;

function waitBeforeRetry(): Promise<void> {
  return new Promise<void>((resolve: (value: void | PromiseLike<void>) => void) => {
    setTimeout(resolve, END_SHARE_RETRY_MS);
  });
}

async function hasServerAnsweredEnd(share: CreateShareResponse): Promise<boolean> {
  try {
    await endShare(share.token, share.ownerSecret);
    return true;
  } catch (error) {
    return error instanceof ShareRejectedError;
  }
}

export async function endShareOrLeaveItToServerExpiry(share: CreateShareResponse): Promise<void> {
  for (let attempt: number = 1; attempt <= END_SHARE_MAX_ATTEMPTS; attempt += 1) {
    if (await hasServerAnsweredEnd(share)) {
      return;
    }
    if (attempt < END_SHARE_MAX_ATTEMPTS) {
      await waitBeforeRetry();
    }
  }
}
