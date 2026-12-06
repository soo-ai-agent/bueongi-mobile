import type { CarriedOrigin, NativeDestination, RouteOrigin } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult } from "../enums/place";
import { setSelectedDestination } from "../api/placeStorage";
import type { SavedPlace, SavedPlacesOutcome } from "../types/place";
import { setPlace } from "./savedPlaces";

export interface PlaceSelectionNavigation {
  goToRouteComparisonWithOrigin: (origin: RouteOrigin) => void;
  goToConfirmLocation: (destination: NativeDestination, origin: CarriedOrigin) => void;
  goBack: () => void;
}

function isPlaceSaved(outcome: SavedPlacesOutcome): boolean {
  switch (outcome.result) {
    case SavePlaceResult.SAVED:
    case SavePlaceResult.LIMIT_REACHED:
      return true;
    case SavePlaceResult.CHANGED_NOT_SAVED:
      notify.info(PlaceResultMessages.SAVE_FAILED);
      return false;
    case SavePlaceResult.LIST_UNREADABLE:
      notify.info(PlaceResultMessages.LIST_UNREADABLE);
      return false;
    default: {
      const unhandled: never = outcome;
      return unhandled;
    }
  }
}

export async function selectSearchedPlace(
  place: NativeDestination,
  params: PlaceSearchParams,
  navigation: PlaceSelectionNavigation,
): Promise<void> {
  switch (params.mode) {
    case PlaceSearchMode.ORIGIN:
      navigation.goToRouteComparisonWithOrigin({
        source: OriginSource.CHOSEN, position: { lat: place.lat, lng: place.lng }, name: place.name
      });
      return;
    case PlaceSearchMode.SAVE_AS:
      if (isPlaceSaved(await setPlace(params.savedPlaceId, place))) {
        navigation.goBack();
      }
      return;
    case PlaceSearchMode.DESTINATION:
      await setSelectedDestination(place);
      navigation.goToConfirmLocation(place, params.origin);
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

export function selectSavedPlace(
  savedPlace: SavedPlace, onSelected: (place: NativeDestination) => void
): Promise<void> {
  return selectDestination(savedPlace.place, onSelected);
}
