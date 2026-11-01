import type { LatLng, NativeDestination, RouteMarker } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";

export interface CreateShareResponse {
  token: string;
  ownerSecret: string;
  shareUrl: string;
  expiresAt: string;
}
export interface ShareRemaining {
  remainingMeters: number;
  remainingSeconds: number;
}
export interface ShareRoute {
  destination: NativeDestination;
  path: LatLng[];
  safetySpotMarkers: RouteMarker[];
  type: RouteType;
  totalDistanceMeters: number;
  totalTimeSeconds: number;
}
