import type { PlaceSearchMode } from "../enums/navigation";
import type { CarriedOrigin, DestinationSelection, LatLng, NativeDestination, RouteOption } from "./types";

export interface SelectedRouteParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export type PlaceSearchParams =
  | { mode: PlaceSearchMode.DESTINATION; origin: CarriedOrigin; keyword: string }
  | { mode: PlaceSearchMode.ORIGIN }
  | { mode: PlaceSearchMode.HOME };

export interface HomeSetupParams {
  place: DestinationSelection;
}

export interface ArrivalStats {
  durationMinutes: number;
  walkedMeters: number;
  safetySpotCount: number;
}

export interface RouteComparisonParams {
  destination?: NativeDestination;
  origin: CarriedOrigin;
}

// https://reactnavigation.org/docs/typescript/?config=static
// `undefined` 는 넘길 값이 없는 화면이다.
export type RootStackParamList = {
  LocationPermission: undefined;
  Consent: undefined;
  AdTracking: undefined;
  Home: undefined;
  AppLegal: undefined;
  Arrived: ArrivalStats;

  Navigation: SelectedRouteParams;
  HomeSetup: HomeSetupParams;
  PlaceSearch: PlaceSearchParams;
  RouteComparison: RouteComparisonParams;
};
