import { Share } from "react-native";
import { notify } from "../../common/lib/notify";
import { ButtonVariant } from "../../common/enums/button";
import { ShareResultMessages, ShareStatus } from "../../share/enums/share";
import type { ShareRemaining } from "../../share/types/share";
import { NavigationLabel } from "../enums/navigation";
import type { ShareNotice } from "../types/navigation";
import type { RouteRemaining } from "./routeProgress";

export function shareRemainingOf(remaining: RouteRemaining): ShareRemaining {
  return { remainingMeters: remaining.distanceMeters, remainingSeconds: remaining.timeSeconds };
}

export async function shareLinkOrNotify(
  shareUrl: string,
  confirmBackgroundSharing: () => Promise<void>,
): Promise<void> {
  if (shareUrl === "") {
    notify.sharePreparing(ShareResultMessages.LINK_PREPARING);
    return;
  }
  try {
    await Share.share({ message: shareUrl });
  } catch {
    notify.shareFailed(ShareResultMessages.SHEET_FAILED);
    return;
  }
  await confirmBackgroundSharing();
}

const NOT_SHARED_NOTICE: ShareNotice = {
  isShared: false, text: NavigationLabel.NOT_SHARED, shareLabel: NavigationLabel.SHARE,
  shareVariant: ButtonVariant.ACCENT
};
const SHARED_NOTICE: ShareNotice = {
  isShared: true, text: NavigationLabel.SHARED, shareLabel: NavigationLabel.SHARE,
  shareVariant: ButtonVariant.ACCENT
};
const WATCHED_NOTICE: ShareNotice = {
  isShared: true, text: NavigationLabel.WATCHED, shareLabel: NavigationLabel.SHARE_AGAIN,
  shareVariant: ButtonVariant.SECONDARY
};

export function shareNoticeOf(shareStatus: ShareStatus, isGuardianWatching: boolean): ShareNotice {
  switch (shareStatus) {
    case ShareStatus.PREPARING:
    case ShareStatus.EXPIRED:
    case ShareStatus.FAILED:
      return NOT_SHARED_NOTICE;
    case ShareStatus.OK:
    case ShareStatus.DELAYED:
      return isGuardianWatching ? WATCHED_NOTICE : SHARED_NOTICE;
    default: {
      const unhandled: never = shareStatus;
      return unhandled;
    }
  }
}
