import { MapMarkerType } from "../../enums/common/map";
import { RouteTagVariant, RouteType } from "../../enums/route/route";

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

/** 백엔드 SafetySpotPoi 직렬화 그대로 — 아래 정보 필드는 항상 오며 데이터 결측 시 null 이다. */
export interface RouteMarkerResponseDto {
  type: MapMarkerType;
  x: number;
  y: number;
  lat: number;
  lng: number;
  name: string | null;
  purpose: string | null;
  cameraCount: number | null;
  address: string | null;
  phone: string | null;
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
  /** 시설 데이터 기준일 "YYYY.MM". 백엔드 규격상 미상이면 null 로 직렬화된다. */
  basedOn: string | null;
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
  /** 아래 optional 필드는 백엔드 @JsonInclude(NON_NULL) — 폴백 경로 응답에선 키 자체가 생략된다. */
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

/** 백엔드 공유 조회 직렬화 그대로 — 위치 미보고·잔여 미지정 값은 명시적 null 로 온다. */
export interface ShareWatchingResponseDto {
  watching: boolean;
  lat: number | null;
  lng: number | null;
  updated_at: string | null;
  expired: boolean;
  remaining_m: number | null;
  remaining_s: number | null;
}
