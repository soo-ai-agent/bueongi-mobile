import type { LatLng, NativeDestination, RouteOption } from "./types";

export interface SelectedRouteParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

interface ArrivedParams {
  destinationName: string;
}

interface ConfirmLocationParams {
  destination: NativeDestination;
  manualOrigin?: LatLng;
}

interface PlaceSearchParams {
  saveAs?: { savedPlaceId: string; label: string };
  isOriginSearch?: boolean;
  currentOrigin?: LatLng;
  keyword?: string;
}

export interface RouteComparisonParams {
  destination?: NativeDestination;
  manualOrigin?: LatLng;
}

// https://reactnavigation.org/docs/typescript/?config=static
export type RootStackParamList = {
  LocationPermission: undefined;
  Home: undefined;
  Guardians: undefined;
  AppLegal: undefined;
  SavedPlaces: undefined;

  Navigation: SelectedRouteParams;
  RouteDetail: SelectedRouteParams;
  Arrived: ArrivedParams;
  ConfirmLocation: ConfirmLocationParams;
  PlaceSearch: PlaceSearchParams | undefined;
  RouteComparison: RouteComparisonParams;
};
