import type { MapMarkerType } from "../enums/map";
import type { RouteType } from "../enums/route";
export interface LatLng {
  lat: number;
  lng: number;
}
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
export type SafetyItemName =
  | 'cctv'
  | 'lamp'
  | 'bell'
  | 'safehouse'
  | 'police'
  | 'safePath';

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
