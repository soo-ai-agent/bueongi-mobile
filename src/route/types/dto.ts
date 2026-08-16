import { MapMarkerType } from "../../common/enums/map";
import { RouteTagVariant, RouteType } from "../../common/enums/route";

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
  /**
   * 아래 여섯은 **함께 있거나 함께 없다** — 실경로(RouteOptionAssembler)는 여섯을 다 채우고,
   * 폴백 경로(RouteService)는 하나도 안 채운다. 백엔드 @JsonInclude(NON_NULL) 이라 키 자체가 빠진다.
   * 와이어 모양이라 한 덩이로 묶지 못해, 사유를 필드마다가 아니라 여기 한 번만 적는다.
   */
  path?: RoutePointResponseDto[];
  steps?: NavigationStepResponseDto[];
  score?: number;
  markers?: RouteMarkerResponseDto[];
  breakdown?: RouteScoreBreakdownResponseDto;
  provenance?: RouteProvenanceResponseDto;
}
