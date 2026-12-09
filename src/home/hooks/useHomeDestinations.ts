import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { GivenOrigin, NativeDestination, UserLocation } from "../../common/types/types";
import type { RootStackParameterList } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { NO_DESTINATION } from "../../common/lib/destinationPick";
import { makeGpsOrigin } from "../lib/gpsOrigin";

export interface HomeDestinations {
  openRoute: (destination: NativeDestination) => void;
  openPlaceSearch: () => void;
  openHomeSetup: () => void;
  openLegal: () => void;
}

/**
 * 홈 화면에서 다른 화면으로 이동하는 함수를 만듭니다.
 *
 * @param userLocation 출발지로 넘길 현재 위치
 * @returns 경로 비교, 장소 검색, 집 등록, 약관 화면을 여는 함수
 */
export function useHomeDestinations(userLocation: UserLocation): HomeDestinations {
  const navigation: NativeStackNavigationProp<RootStackParameterList> =
    useNavigation<NativeStackNavigationProp<RootStackParameterList>>();
  const origin: GivenOrigin = makeGpsOrigin(userLocation);

  const openRoute = (destination: NativeDestination): void => {
    navigation.navigate("RouteCompare", { destination, origin });
  };

  const openPlaceSearch = (): void => {
    navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.DESTINATION, origin, keyword: "" });
  };

  const openHomeSetup = (): void => {
    navigation.navigate("HomeSetup", { place: NO_DESTINATION });
  };

  const openLegal = (): void => {
    navigation.navigate("AppLegal");
  };

  return { openRoute, openPlaceSearch, openHomeSetup, openLegal };
}
