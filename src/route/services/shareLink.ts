import { Share } from "react-native";
import { notify } from "../../common/lib/notify";
import { ShareResultMessages } from "../../share/enums/share";
import type { ShareRemaining } from "../../share/types/share";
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
