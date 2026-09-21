import { RouteTagVariant, RouteType } from "../../common/enums/route";
import type { SafetyAxisName } from "../../common/types/types";

export interface RoutePointResponseDto {
  lat: number;
  lng: number;
}

export interface RouteTagResponseDto {
  text: string;
  variant: RouteTagVariant;
}

/** 백엔드 SafetySpotPoi 직렬화 그대로 — 결측은 서버가 빈 값으로 메워 보낸다. */
export interface RouteMarkerResponseDto {
  /** 와이어 값 — 앱이 그리지 않는 종류도 오므로 좁히기 전까지는 문자열이다. */
  type: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  name: string;
  purpose: string;
  /** CCTV 만 카메라 대수를 준다 — 그 밖의 시설은 null 이라 배지를 숨긴다. */
  cameraCount: number | null;
  address: string;
  phone: string;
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
  crimeProneAreaCount: number;
  /** 점수를 만든 축. 백엔드 SafetyAxis 의 와이어 값. */
  scoredAxes: SafetyAxisName[];
  /** 주변에 자료가 없어 계산에서 뺀 축. */
  unscoredAxes: SafetyAxisName[];
  /** scoredAxes 가 가진 가중치 합(0~1). */
  axisCoverage: number;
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
