import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { CarriedOrigin, NativeDestination, UserLocation } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { toGpsOrigin } from "../lib/gpsOrigin";

export interface HomeDestinations {
  openRoute: (destination: NativeDestination) => void;
  openPlaceSearch: () => void;
  openHomeRegistration: () => void;
  openLegal: () => void;
}

export function useHomeDestinations(userLocation: UserLocation): HomeDestinations {
  const navigation: NativeStackNavigationProp<RootStackParamList> =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const origin: CarriedOrigin = toGpsOrigin(userLocation);

  const openRoute = (destination: NativeDestination): void => {
    navigation.navigate("RouteComparison", { destination, origin });
  };

  const openPlaceSearch = (): void => {
    navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.DESTINATION, origin, keyword: "" });
  };

  const openHomeRegistration = (): void => {
    navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.HOME });
  };

  const openLegal = (): void => {
    navigation.navigate("AppLegal");
  };

  return { openRoute, openPlaceSearch, openHomeRegistration, openLegal };
}
