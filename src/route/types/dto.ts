import { RouteType } from "../../common/enums/route";
import type { LatLng } from "../../common/types/types";
import type { SafetyItemName } from "../../common/enums/route";
import type { SafetyPreference } from "../enums/routeSearch";

export interface RouteRequestDto {
  origin: LatLng;
  destination: LatLng & { name?: string };
  safetyPreference?: SafetyPreference;
  reroute?: boolean;
}

interface RoutePointResponseDto {
  lat: number;
  lng: number;
}

interface RouteTagResponseDto {
  text: string;
}

export interface RouteMarkerResponseDto {
  type: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  name: string;
  purpose: string;
  cameraCount: number | null;
  address: string;
  phone: string;
}

interface NavigationStepResponseDto {
  lat: number;
  lng: number;
  description: string;
  distanceMeters: number;
  timeSeconds: number;
}

interface RouteScoreDetailResponseDto {
  safePathOverlap: number;
  unscoredItems: SafetyItemName[];
}

interface RouteSourceResponseDto {
  basedOn: string;
  origin: string;
}

export interface SafeRouteResponseDto {
  id: string;
  name: string;
  time: string;
  dist: string;
  tags: RouteTagResponseDto[];
  type: RouteType;
  path?: RoutePointResponseDto[];
  steps?: NavigationStepResponseDto[];
  score?: number;
  markers?: RouteMarkerResponseDto[];
  scoreDetail?: RouteScoreDetailResponseDto;
  source?: RouteSourceResponseDto;
}
