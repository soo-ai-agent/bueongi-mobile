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
export enum SavedPlaceKey {
  HOME = "home",
  SCHOOL = "school",
  WORK = "work",
}
export interface SavedPlace {
  name: string;
  address: string;
  lat: number;
  lng: number;
}
export enum RouteType {
  SAFE = "safe",
  MAIN = "main",
  FAST = "fast",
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
export enum RouteTagVariant {
  DEFAULT = "default",
  MINT = "mint",
  BLUE = "blue",
  YELLOW = "yellow",
  OUTLINE = "outline",
}

export interface RouteOptionTag {
  text: string;
  variant: RouteTagVariant;
}
export enum MapMarkerType {
  CCTV = "cctv",
  BELL = "bell",
  STORE = "store",
  POLICE = "police",
  SAFEHOUSE = "safehouse",
  LAMP = "lamp",
  START = "start",
  END = "end",
  CURRENT_LOCATION = "me",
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
export interface RouteScoreBreakdown {
  routeKm: number;
  cctvDensity: number;
  lampDensity: number;
  bellDensity: number;
  safehouseCount: number;
  policeCount: number;
  safePathOverlap: number;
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
