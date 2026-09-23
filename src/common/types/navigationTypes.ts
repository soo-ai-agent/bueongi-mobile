import type { LatLng, NativeDestination, RouteOption } from "./types";
export type { NativeDestination } from "./types";

export interface SelectedRouteParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export interface ArrivedParams {
  destinationName?: string;
}

export interface ConfirmLocationParams {
  destination?: NativeDestination;
  manualOrigin?: LatLng;
}

export interface PlaceSearchParams {
  saveAs?: { slotId: string; label: string };
  asOrigin?: boolean;
  currentOrigin?: LatLng;
  keyword?: string;
}

export interface RouteComparisonParams {
  destination?: NativeDestination;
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
  Arrived: ArrivedParams | undefined;
  ConfirmLocation: ConfirmLocationParams | undefined;
  PlaceSearch: PlaceSearchParams | undefined;
  RouteComparison: RouteComparisonParams | undefined;
};
