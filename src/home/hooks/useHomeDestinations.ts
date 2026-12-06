import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { CarriedOrigin, NativeDestination, UserLocation } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { toGpsOrigin } from "../lib/gpsOrigin";

export interface HomeDestinations {
  openRoute: (destination: NativeDestination) => void;
  openPlaceSearch: () => void;
}

export function useHomeDestinations(
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">,
  userLocation: UserLocation,
): HomeDestinations {
  const origin: CarriedOrigin = toGpsOrigin(userLocation);

  const openRoute = (destination: NativeDestination): void => {
    navigation.navigate("RouteComparison", { destination, origin });
  };

  const openPlaceSearch = (): void => {
    navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.DESTINATION, origin, keyword: "" });
  };

  return { openRoute, openPlaceSearch };
}
