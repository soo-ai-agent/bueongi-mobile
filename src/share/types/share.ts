import type { LatLng, NativeDestination, RouteMarker } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";
import type { ActiveShareStatus, ShareLinkStatus } from "../enums/share";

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

export type ActiveShareLoad =
  | { status: ActiveShareStatus.NONE }
  | { status: ActiveShareStatus.ACTIVE; share: CreateShareResponse }
  | { status: ActiveShareStatus.EXPIRED }
  | { status: ActiveShareStatus.UNREADABLE };

export type ShareLinkState =
  | { status: ShareLinkStatus.PREPARING }
  | { status: ShareLinkStatus.ACTIVE; share: CreateShareResponse }
  | { status: ShareLinkStatus.EXPIRED }
  | { status: ShareLinkStatus.FAILED };

export type ShareTimer = { isSet: false } | { isSet: true; id: ReturnType<typeof setTimeout> };
