import type { CarriedOrigin, NativeDestination, RouteOrigin } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import { setSelectedDestination } from "../api/placeStorage";

export interface PlaceSelectionNavigation {
  goToRouteComparisonWithOrigin: (origin: RouteOrigin) => void;
  goToRouteComparison: (destination: NativeDestination, origin: CarriedOrigin) => void;
  goToHomeSetup: (place: NativeDestination) => void;
}

function getChosenOrigin(place: NativeDestination): RouteOrigin {
  return { source: OriginSource.CHOSEN, position: { lat: place.lat, lng: place.lng }, name: place.name };
}

export async function selectSearchedPlace(
  place: NativeDestination,
  params: PlaceSearchParams,
  navigation: PlaceSelectionNavigation,
): Promise<void> {
  switch (params.mode) {
    case PlaceSearchMode.ORIGIN: {
      const origin: RouteOrigin = getChosenOrigin(place);
      navigation.goToRouteComparisonWithOrigin(origin);
      return;
    }
    case PlaceSearchMode.HOME:
      navigation.goToHomeSetup(place);
      return;
    case PlaceSearchMode.DESTINATION:
      await setSelectedDestination(place);
      navigation.goToRouteComparison(place, params.origin);
      return;
    default: {
      const unhandled: never = params;
      return unhandled;
    }
  }
}

export async function selectDestination(
  place: NativeDestination, onSelected: (place: NativeDestination) => void
): Promise<void> {
  await setSelectedDestination(place);
  onSelected(place);
}
