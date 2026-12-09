import type { GivenOrigin, NativeDestination, RouteOrigin } from "../../common/types/types";
import type { PlaceSearchParameters } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import { setPickedDestination } from "../api/placeStorage";

export interface PlacePickNavigation {
  goToRouteCompareWithOrigin: (origin: RouteOrigin) => void;
  goToRouteCompare: (destination: NativeDestination, origin: GivenOrigin) => void;
  goToHomeSetup: (place: NativeDestination) => void;
}

function getPickedOrigin(place: NativeDestination): RouteOrigin {
  return { source: OriginSource.PICKED, position: { lat: place.lat, lng: place.lng }, name: place.name };
}

export async function pickSearchedPlace(
  place: NativeDestination,
  parameters: PlaceSearchParameters,
  navigation: PlacePickNavigation,
): Promise<void> {
  switch (parameters.mode) {
    case PlaceSearchMode.ORIGIN: {
      const origin: RouteOrigin = getPickedOrigin(place);
      navigation.goToRouteCompareWithOrigin(origin);
      return;
    }
    case PlaceSearchMode.HOME:
      navigation.goToHomeSetup(place);
      return;
    case PlaceSearchMode.DESTINATION:
      await setPickedDestination(place);
      navigation.goToRouteCompare(place, parameters.origin);
      return;
    default: {
      const missed: never = parameters;
      return missed;
    }
  }
}

export async function saveDestination(
  place: NativeDestination, onPicked: (place: NativeDestination) => void
): Promise<void> {
  await setPickedDestination(place);
  onPicked(place);
}
