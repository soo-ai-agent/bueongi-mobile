import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { CarriedOrigin, UserLocation } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { useRegisteredPlaces, type RegisteredPlaces } from "../../place/hooks/useRegisteredPlaces";
import type { SavedPlace } from "../../place/types/place";
import { toGpsOrigin } from "../lib/gpsOrigin";

export interface HomeDestinations {
  registeredPlaces: SavedPlace[];
  selectSavedPlace: (savedPlace: SavedPlace) => Promise<void>;
  openPlaceSearch: () => void;
}

export function useHomeDestinations(
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">,
  userLocation: UserLocation,
): HomeDestinations {
  const origin: CarriedOrigin = toGpsOrigin(userLocation);
  const { registeredPlaces, selectSavedPlace }: RegisteredPlaces = useRegisteredPlaces((place) => {
    navigation.navigate("RouteComparison", { destination: place, origin });
  });

  const openPlaceSearch = (): void => {
    navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.DESTINATION, origin, keyword: "" });
  };

  return { registeredPlaces, selectSavedPlace, openPlaceSearch };
}
