import type { LatLng, NativeDestination, RouteOption } from "./types";
export type { NativeDestination } from "./types";

// 고른 경로로 길안내·상세를 여는 화면의 공통 파라미터.
export interface SelectedRouteParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export interface ArrivedParams {
  destinationName?: string; // 목적지 이름 없이 도착 화면만 여는 흐름이 있어 없음
}

export interface ConfirmLocationParams {
  destination?: NativeDestination; // 지도를 눌러 목적지를 고르러 들어오면 없음
  manualOrigin?: LatLng; // 출발지를 손으로 고르지 않았으면 없음
}

export interface PlaceSearchParams {
  saveAs?: { slotId: string; label: string }; // 자주 가는 장소 등록 모드로 들어올 때만 있음
  asOrigin?: boolean; // 출발지를 고르러 들어올 때만 있음
  currentOrigin?: LatLng; // 출발지를 이미 잡은 화면에서 들어올 때만 있음
  // 이미 고른 곳을 고치러 들어올 때만 있음 — 검색바를 그 이름으로 채워 다시 치지 않게 한다.
  keyword?: string;
}

export interface RouteComparisonParams {
  destination?: NativeDestination; // 목적지를 아직 안 고르고 들어오면 없음
  manualOrigin?: LatLng; // 출발지를 손으로 고르지 않았으면 없음
}

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  EmergencyContacts: undefined;
  AppLegal: undefined;
  SavedPlaces: undefined;
  Navigation: SelectedRouteParams;
  RouteDetail: SelectedRouteParams;
  Arrived: ArrivedParams | undefined;
  ConfirmLocation: ConfirmLocationParams | undefined;
  PlaceSearch: PlaceSearchParams | undefined;
  RouteComparison: RouteComparisonParams | undefined;
};
