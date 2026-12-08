import { Share } from "react-native";
import { notify } from "../../common/lib/notify";
import { ShareResultMessages, ShareStatus } from "../../share/enums/share";
import type { ShareRemaining } from "../../share/types/share";
import { NavigationLabel, ShareNoticeTone } from "../enums/navigation";
import type { ShareNotice } from "../types/navigation";
import type { RouteRemaining } from "./routeProgress";

export function getShareRemaining(remaining: RouteRemaining): ShareRemaining {
  return { remainingMeters: remaining.distanceMeters, remainingSeconds: remaining.timeSeconds };
}

export async function sendShareLink(shareUrl: string): Promise<boolean> {
  if (shareUrl === "") {
    notify.sharePreparing(ShareResultMessages.LINK_PREPARING);
    return false;
  }
  try {
    await Share.share({ message: shareUrl });
    return true;
  } catch {
    notify.shareFailed(ShareResultMessages.SHEET_FAILED);
    return false;
  }
}

const NOT_SHARED_NOTICE: ShareNotice = {
  tone: ShareNoticeTone.NOT_SHARED,
  text: NavigationLabel.NOT_SHARED,
  shareLabel: NavigationLabel.SHARE,
};
const SHARED_NOTICE: ShareNotice = {
  tone: ShareNoticeTone.SHARED,
  text: NavigationLabel.SHARED,
  shareLabel: NavigationLabel.SHARE_AGAIN,
};
const WATCHED_NOTICE: ShareNotice = {
  tone: ShareNoticeTone.WATCHED,
  text: NavigationLabel.WATCHED,
  shareLabel: NavigationLabel.SHARE_AGAIN,
};

export function getShareNotice(
  shareStatus: ShareStatus, hasSentLink: boolean, isGuardianWatching: boolean,
): ShareNotice {
  switch (shareStatus) {
    case ShareStatus.PREPARING:
    case ShareStatus.EXPIRED:
    case ShareStatus.FAILED:
      return NOT_SHARED_NOTICE;
    case ShareStatus.OK:
    case ShareStatus.DELAYED:
      if (isGuardianWatching) {
        return WATCHED_NOTICE;
      }
      if (hasSentLink) {
        return SHARED_NOTICE;
      }
      return NOT_SHARED_NOTICE;
    default: {
      const unhandled: never = shareStatus;
      return unhandled;
    }
  }
}
