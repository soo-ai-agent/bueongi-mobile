import type { LatLng, NativeDestination, RouteOption } from "./types";
export type { NativeDestination } from "./types";

export interface SelectedRouteParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export interface ArrivedParams {
  destinationName: string;
}

export interface ConfirmLocationParams {
  destination: NativeDestination;
  manualOrigin?: LatLng;
}

export interface PlaceSearchParams {
  saveAs?: { slotId: string; label: string };
  asOrigin?: boolean;
  currentOrigin?: LatLng;
  keyword?: string;
}

export interface RouteComparisonParams {
  destination?: NativeDestination; // merge navigate(출발지만 갱신해 복귀)가 있어 부분 갱신을 허용해야 한다
  manualOrigin?: LatLng;
}

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  EmergencyContacts: undefined;
  AppLegal: undefined;
  SavedPlaces: undefined;
  Navigation: SelectedRouteParams;
  RouteDetail: SelectedRouteParams;
  Arrived: ArrivedParams;
  ConfirmLocation: ConfirmLocationParams;
  PlaceSearch: PlaceSearchParams | undefined;
  RouteComparison: RouteComparisonParams;
};
