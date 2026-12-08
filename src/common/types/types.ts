import type { UserLocationStatus } from "../enums/location";
import type { MapMarkerType } from "../enums/map";
import type { OriginSource, RouteType, SafetyItemName } from "../enums/route";

export interface LatLng {
  lat: number;
  lng: number;
}

export type UserLocation =
  | { status: UserLocationStatus.WAITING }
  | { status: UserLocationStatus.LOCATED; position: LatLng; isMoving: boolean; failureMessage: string }
  | { status: UserLocationStatus.FAILED; failureMessage: string };

export type CarriedOrigin =
  | { source: OriginSource.NONE }
  | { source: OriginSource.GPS; position: LatLng }
  | { source: OriginSource.CHOSEN; position: LatLng; name: string };

export type RouteOrigin = Exclude<CarriedOrigin, { source: OriginSource.NONE }>;

export interface NativeDestination {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface NavigationStep {
  lat: number;
  lng: number;
  description: string;
  distanceMeters: number;
  timeSeconds: number;
}

interface RouteOptionTag {
  text: string;
}

export interface RouteMarker {
  type: MapMarkerType;
  x: number;
  y: number;
  lat: number;
  lng: number;
  name: string;
  purpose: string;
  cameraCount: number;
  address: string;
  phone: string;
}

interface RouteScoreDetail {
  safePathOverlap: number;
  unscoredItems: SafetyItemName[];
}

interface RouteSource {
  basedOn: string;
  origin: string;
}

export interface RouteOption {
  id: string;
  name: string;
  time: string;
  dist: string;
  tags: RouteOptionTag[];
  type: RouteType;
  path: LatLng[];
  steps: NavigationStep[];
  score: number;
  markers: RouteMarker[];
  scoreDetail: RouteScoreDetail;
  source: RouteSource;
}

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: NativeDestination };
