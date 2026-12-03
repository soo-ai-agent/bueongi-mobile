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

/**
 * [Root Stack 화면 및 Params 타입 정의]
 * - 공식문서: https://reactnavigation.org/docs/typescript/?config=static
 *
 * - 화면 이름과 Params 타입을 매핑
 *    - undefined: 전달할 Params 없음
 *    - Params | undefined: Params 선택 사항
 *    - Params 타입을 createNativeStackNavigator에 전달하여 타입 검사
 */
export type RootStackParamList = {
  LocationPermission: undefined;
  Onboarding: undefined;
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
