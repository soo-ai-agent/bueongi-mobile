import type { CarriedOrigin, NativeDestination, RouteOrigin } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult } from "../enums/place";
import { setPlace, setSelectedDestination } from "../api/placeStorage";
import type { SavedPlacesOutcome } from "../api/placeStorage";

export interface PlaceSelectionNavigation {
  goToRouteComparisonWithOrigin: (origin: RouteOrigin) => void;
  goToConfirmLocation: (destination: NativeDestination, origin: CarriedOrigin) => void;
  goBack: () => void;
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
    case PlaceSearchMode.SAVE_AS: {
      const { result }: SavedPlacesOutcome = await setPlace(params.savedPlaceId, place);
      if (result === SavePlaceResult.CHANGED_NOT_SAVED) {
        notify.info(PlaceResultMessages.SAVE_FAILED);
      }
      navigation.goBack();
      return;
    }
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
