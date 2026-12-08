import { ShareLinkStatus, ShareStatus } from "../enums/share";
import type { ShareLinkState } from "../types/share";

export function judgeShareStatus(link: ShareLinkState, isSendingDelayed: boolean): ShareStatus {
  switch (link.status) {
    case ShareLinkStatus.PREPARING:
      return ShareStatus.PREPARING;
    case ShareLinkStatus.ACTIVE:
      if (isSendingDelayed) {
        return ShareStatus.DELAYED;
      }
      return ShareStatus.OK;
    case ShareLinkStatus.EXPIRED:
      return ShareStatus.EXPIRED;
    case ShareLinkStatus.FAILED:
      return ShareStatus.FAILED;
    default: {
      const unhandled: never = link;
      return unhandled;
    }
  }
}

export function isShareActive(link: ShareLinkState): boolean {
  return link.status === ShareLinkStatus.ACTIVE;
}

export function shareUrlOf(link: ShareLinkState): string {
  if (link.status === ShareLinkStatus.ACTIVE) {
    return link.share.shareUrl;
  }
  return "";
}
