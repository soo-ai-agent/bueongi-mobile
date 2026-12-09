import type { PlaceSearchMode } from "../enums/navigation";
import type { GivenOrigin, DestinationPick, LatLng, NativeDestination, RouteOption } from "./types";

export interface PickedRouteParameters {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export type PlaceSearchParameters =
  | { mode: PlaceSearchMode.DESTINATION; origin: GivenOrigin; keyword: string }
  | { mode: PlaceSearchMode.ORIGIN }
  | { mode: PlaceSearchMode.HOME };

interface HomeSetupParameters {
  place: DestinationPick;
}

export interface WalkResult {
  durationMinutes: number;
  walkedMeters: number;
  safetySpotCount: number;
}

interface RouteCompareParameters {
  destination?: NativeDestination;
  origin: GivenOrigin;
}

// https://reactnavigation.org/docs/typescript/?config=static
// `undefined` 는 넘길 값이 없는 화면이다.
export type RootStackParameterList = {
  LocationPermission: undefined;
  Consent: undefined;
  AdTracking: undefined;
  Home: undefined;
  AppLegal: undefined;
  Arrived: WalkResult;

  Navigation: PickedRouteParameters;
  HomeSetup: HomeSetupParameters;
  PlaceSearch: PlaceSearchParameters;
  RouteCompare: RouteCompareParameters;
};
