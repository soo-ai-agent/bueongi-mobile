import { ShareLinkStatus, ShareStatus } from "../enums/share";
import type { ShareLinkState } from "../types/share";

export function getShareStatus(link: ShareLinkState, isSendingDelayed: boolean): ShareStatus {
  switch (link.status) {
    case ShareLinkStatus.PREPARING:
      return ShareStatus.PREPARING;
    case ShareLinkStatus.ACTIVE:
      if (isSendingDelayed) {
        return ShareStatus.DELAYED;
      }
      return ShareStatus.OK;
    case ShareLinkStatus.TIME_OVER:
      return ShareStatus.TIME_OVER;
    case ShareLinkStatus.FAILED:
      return ShareStatus.FAILED;
    default: {
      const missed: never = link;
      return missed;
    }
  }
}

export function isShareActive(link: ShareLinkState): boolean {
  return link.status === ShareLinkStatus.ACTIVE;
}

export function getShareUrl(link: ShareLinkState): string {
  if (link.status === ShareLinkStatus.ACTIVE) {
    return link.share.shareUrl;
  }
  return "";
}
