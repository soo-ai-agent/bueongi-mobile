import type { PlaceSearchMode } from "../enums/navigation";
import type { CarriedOrigin, LatLng, NativeDestination, RouteOption } from "./types";

export interface SelectedRouteParams {
  route: RouteOption;
  origin: LatLng;
  originName: string;
  destination: NativeDestination;
}

interface ArrivedParams {
  destinationName: string;
}

interface ConfirmLocationParams {
  destination: NativeDestination;
  origin: CarriedOrigin;
}

export type PlaceSearchParams =
  | { mode: PlaceSearchMode.DESTINATION; origin: CarriedOrigin; keyword: string }
  | { mode: PlaceSearchMode.ORIGIN }
  | { mode: PlaceSearchMode.SAVE_AS; savedPlaceId: string; label: string };

export interface RouteComparisonParams {
  destination?: NativeDestination;
  origin: CarriedOrigin;
}

// https://reactnavigation.org/docs/typescript/?config=static
// `undefined` 는 넘길 값이 없는 화면이다.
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
  PlaceSearch: PlaceSearchParams;
  RouteComparison: RouteComparisonParams;
};
