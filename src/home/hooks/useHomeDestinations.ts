import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { LatLng } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { useSavedPlaces, type SavedPlaces } from "../../place/hooks/useSavedPlaces";
import type { SavedPlace } from "../../place/types/place";

export interface HomeDestinations {
  savedPlaces: SavedPlace[];
  selectSavedPlace: (savedPlace: SavedPlace) => Promise<void>;
  openPlaceSearch: () => void;
}

export function useHomeDestinations(
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">,
  position: LatLng | undefined,
): HomeDestinations {
  const { savedPlaces, selectSavedPlace }: SavedPlaces = useSavedPlaces((place) => {
    if (position) {
      navigation.navigate("RouteComparison", { destination: place, manualOrigin: position });
    } else {
      navigation.navigate("RouteComparison", { destination: place });
    }
  });

  const openPlaceSearch = (): void => {
    navigation.navigate("PlaceSearch", position ? { currentOrigin: position } : {});
  };

  return { savedPlaces, selectSavedPlace, openPlaceSearch };
}
