import { MapMarkerType } from "../enums/map";
import { RouteType } from "../enums/route";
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
/** 안전 점수를 이루는 평가 항목. 백엔드 SafetyItem 의 와이어 값과 동형. */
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
  /** 시설 데이터 기준일 "YYYY.MM". 미상은 빈 문자열(경계 정규화). */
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
