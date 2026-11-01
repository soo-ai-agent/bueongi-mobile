import type { LatLng, NativeDestination } from "../../common/types/types";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult } from "../enums/place";
import { setPlace, setSelectedDestination } from "../api/placeStorage";

interface SelectPlaceParams {
  saveAs?: { savedPlaceId: string; label: string };
  isOriginSearch: boolean;
}

interface SelectPlaceNavigation {
  goToRouteComparisonWithOrigin: (origin: LatLng) => void;
  goToConfirmLocation: (destination: NativeDestination) => void;
  goBack: () => void;
}

/** 검색 화면에서 장소를 고르면 용도(출발지 지정·장소 저장·목적지 선택)에 따라 처리합니다. */
export function useSelectPlace(
  { saveAs, isOriginSearch }: SelectPlaceParams,
  navigation: SelectPlaceNavigation,
): (place: NativeDestination) => Promise<void> {
  return async (place: NativeDestination): Promise<void> => {
    if (isOriginSearch) {
      navigation.goToRouteComparisonWithOrigin({ lat: place.lat, lng: place.lng });
      return;
    }
    if (saveAs) {
      const { result } = await setPlace(saveAs.savedPlaceId, place);
      if (result === SavePlaceResult.CHANGED_NOT_SAVED) {
        notify.info(PlaceResultMessages.SAVE_FAILED);
      }
      navigation.goBack();
      return;
    }
    await setSelectedDestination(place);
    navigation.goToConfirmLocation(place);
  };
}
