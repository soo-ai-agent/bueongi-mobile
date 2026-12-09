import { endShare, ShareRejectedError } from "../api/share";
import type { CreateShareResponse } from "../types/share";

const END_SHARE_MAX_TRIES: number = 3;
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

export async function endShareSafely(share: CreateShareResponse): Promise<void> {
  for (let tryCount: number = 1; tryCount <= END_SHARE_MAX_TRIES; tryCount += 1) {
    if (await hasServerAnsweredEnd(share)) {
      return;
    }
    if (tryCount < END_SHARE_MAX_TRIES) {
      await waitBeforeRetry();
    }
  }
}
