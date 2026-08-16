import type { LatLng, NativeDestination, RouteOption } from "./types";
import { SavedPlaceKey } from "../enums/place";
export type { NativeDestination } from "./types";

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Navigation: {
    route: RouteOption;
    origin: LatLng;
    destination: NativeDestination;
  };
  EmergencyContacts: undefined;
  SavedPlaces: undefined;
  Arrived: { destinationName?: string } | undefined;
  ConfirmLocation:
    { destination?: NativeDestination; manualOrigin?: LatLng } | undefined;
  PlaceSearch:
    { saveAs?: SavedPlaceKey; asOrigin?: boolean; currentOrigin?: LatLng }
    | undefined;
  RouteComparison:
    { destination?: NativeDestination; manualOrigin?: LatLng } | undefined;
  RouteDetail: {
    route: RouteOption;
    origin: LatLng;
    destination: NativeDestination;
  };
};
