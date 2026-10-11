import type { LatLng, NativeDestination, RouteMapPoi } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";

export interface CreateShareResponse {
  token: string;
  ownerSecret: string;
  shareUrl: string;
  expiresAt: string;
}
export interface ShareRemaining {
  remainingM: number;
  remainingS: number;
}
export interface ShareRoute {
  destination: NativeDestination;
  path: LatLng[];
  safetySpotMarkers: RouteMapPoi[];
  type: RouteType;
  totalDistanceM: number;
  totalTimeS: number;
}
