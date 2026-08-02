import type { MapMarkerType, RouteTagVariant, RouteType } from "../types";

export interface PlaceResponseDto {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface RoutePointResponseDto {
  lat: number;
  lng: number;
}

export interface RouteTagResponseDto {
  text: string;
  variant: RouteTagVariant;
}

export interface RouteMarkerResponseDto {
  type: MapMarkerType;
  x: number;
  y: number;
  lat: number;
  lng: number;
  name?: string;
  purpose?: string;
  cameraCount?: number;
  address?: string;
  phone?: string;
}

export interface NavigationStepResponseDto {
  index: number;
  lat: number;
  lng: number;
  description: string;
  turnType: number;
  distanceM: number;
  timeS: number;
  pointType: string;
}

export interface RouteScoreBreakdownResponseDto {
  routeKm: number;
  cctvDensity: number;
  lampDensity: number;
  bellDensity: number;
  safehouseCount: number;
  policeCount: number;
  safePathOverlap: number;
}

export interface RouteProvenanceResponseDto {
  kind: string;
  basedOn?: string;
  origin: string;
}

export interface SafeRouteResponseDto {
  id: string;
  name: string;
  time: string;
  dist: string;
  desc: string;
  tags: RouteTagResponseDto[];
  type: RouteType;
  path?: RoutePointResponseDto[];
  steps?: NavigationStepResponseDto[];
  score?: number;
  markers?: RouteMarkerResponseDto[];
  breakdown?: RouteScoreBreakdownResponseDto;
  provenance?: RouteProvenanceResponseDto;
}

export interface CreateShareResponseDto {
  token: string;
  owner_secret: string;
  share_url: string;
  expires_at: string;
}

export interface ShareWatchingResponseDto {
  watching: boolean;
  lat: number | null;
  lng: number | null;
  updated_at: string | null;
  expired: boolean;
  remaining_m: number | null;
  remaining_s: number | null;
}
