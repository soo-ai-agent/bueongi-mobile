import { useMemo } from "react";
import { Share } from "react-native";
import { notify } from "../../common/lib/notify";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import { ShareResultMessages } from "../../share/enums/share";
import { useShareSession } from "../../share/hooks/useShareSession";
import type { RouteRemaining } from "../lib/routeProgress";

interface NavigationShareParams {
  livePosition: LatLng;
  destination: NativeDestination;
  routeOption: RouteOption;
  safetySpotMarkers: RouteMarker[];
  routeTotal: RouteRemaining;
  remaining: RouteRemaining;
  initialEtaMinutes: number;
}

export function useNavigationShare(params: NavigationShareParams) {
  const {
    livePosition, destination, routeOption, safetySpotMarkers, routeTotal, remaining, initialEtaMinutes
  } = params;

  const shareRoute = useMemo(
    () => ({
      destination,
      path: routeOption.path,
      safetySpotMarkers,
      type: routeOption.type,
      totalDistanceMeters: routeTotal.distanceMeters,
      totalTimeSeconds: routeTotal.timeSeconds,
    }),
    [destination, routeOption.path, safetySpotMarkers, routeOption.type, routeTotal],
  );
  const { shareUrl, shareStatus, isGuardianWatching, confirmBackgroundSharing, endShareSession } = useShareSession(
    livePosition,
    { remainingMeters: remaining.distanceMeters, remainingSeconds: remaining.timeSeconds },
    initialEtaMinutes,
    shareRoute,
  );

  const shareLink = async () => {
    if (!shareUrl) {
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
  };

  return { shareUrl, shareStatus, isGuardianWatching, endShareSession, shareLink };
}
