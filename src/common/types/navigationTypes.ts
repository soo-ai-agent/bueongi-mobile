import type { PlaceSearchMode } from "../enums/navigation";
import type { GivenOrigin, DestinationPick, LatLng, NativeDestination, RouteOption } from "./types";

export interface PickedRouteParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export type PlaceSearchParams =
  | { mode: PlaceSearchMode.DESTINATION; origin: GivenOrigin; keyword: string }
  | { mode: PlaceSearchMode.ORIGIN }
  | { mode: PlaceSearchMode.HOME };

interface HomeSetupParams {
  place: DestinationPick;
}

export interface WalkResult {
  durationMinutes: number;
  walkedMeters: number;
  safetySpotCount: number;
}

interface RouteCompareParams {
  destination?: NativeDestination;
  origin: GivenOrigin;
}

// https://reactnavigation.org/docs/typescript/?config=static
// `undefined` 는 넘길 값이 없는 화면이다.
export type RootStackParamList = {
  LocationPermission: undefined;
  Consent: undefined;
  AdTracking: undefined;
  Home: undefined;
  AppLegal: undefined;
  Arrived: WalkResult;

  Navigation: PickedRouteParams;
  HomeSetup: HomeSetupParams;
  PlaceSearch: PlaceSearchParams;
  RouteCompare: RouteCompareParams;
};
