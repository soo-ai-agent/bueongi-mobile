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
  // 화면을 어디서 여느냐에 따라 넘기는 것이 달라, 파라미터 전체가 없을 수도 있다.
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
