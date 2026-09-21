import { MapMarkerType } from "../enums/map";
import { RouteTagVariant, RouteType } from "../enums/route";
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
export interface SavedPlace {
  name: string;
  address: string;
  lat: number;
  lng: number;
}
/** 자주 가는 장소 한 칸 — 이름·이모지는 사용자가 자유롭게 정한다. 미등록이면 place 가 빈 장소. */
export interface SavedPlaceSlot {
  id: string;
  icon: string;
  label: string;
  place: SavedPlace;
}
export interface NavStep {
  index: number;
  lat: number;
  lng: number;
  description: string;
  turnType: number;
  distanceM: number;
  timeS: number;
  pointType: string;
}

export interface RouteOptionTag {
  text: string;
  variant: RouteTagVariant;
}
export interface RouteMapPoi {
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
/** 안전 점수를 이루는 축. 백엔드 SafetyAxis 의 와이어 값과 동형. */
export type SafetyAxisName =
  | 'cctv'
  | 'lamp'
  | 'bell'
  | 'safehouse'
  | 'police'
  | 'safePath';

export interface RouteScoreBreakdown {
  routeKm: number;
  cctvDensity: number;
  lampDensity: number;
  bellDensity: number;
  safehouseCount: number;
  policeCount: number;
  safePathOverlap: number;
  crimeProneAreaCount: number;
  scoredAxes: SafetyAxisName[];
  unscoredAxes: SafetyAxisName[];
  axisCoverage: number;
}
export interface RouteProvenance {
  kind: string;
  /** 시설 데이터 기준일 "YYYY.MM". 미상은 빈 문자열(경계 정규화). */
  basedOn: string;
  origin: string;
}
export interface RouteOption {
  id: string;
  name: string;
  time: string;
  dist: string;
  desc: string;
  tags: RouteOptionTag[];
  type: RouteType;
  path: LatLng[];
  steps: NavStep[];
  score: number;
  markers: RouteMapPoi[];
  /** 점수 상세·데이터 출처는 폴백 경로엔 없다 — 유무로 화면 노출을 분기하므로 빈 값 대체 불가. */
  breakdown?: RouteScoreBreakdown;
  provenance?: RouteProvenance;
}
