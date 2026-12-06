import { UserLocationStatus } from "../../common/enums/location";
import { MapMarkerType } from "../../common/enums/map";
import { positionMarker } from "../../common/lib/mapMarker";
import { notify } from "../../common/lib/notify";
import type { NativeDestination, UserLocation } from "../../common/types/types";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";
import { writeHomeAddress } from "../api/placeStorage";
import { HomeSetupLabel } from "../enums/homeSetup";
import { PlaceResultMessages } from "../enums/place";
import type { DestinationSelection, HomeSetupView } from "../types/place";

function baseAddressOf(place: NativeDestination): string {
  return place.address.length > 0 ? place.address : place.name;
}

export function homeSetupViewOf(selection: DestinationSelection, userLocation: UserLocation): HomeSetupView {
  if (selection.isSelected) {
    return {
      center: selection.destination,
      markers: [positionMarker(MapMarkerType.END, selection.destination)],
      address: baseAddressOf(selection.destination),
      addressHint: HomeSetupLabel.ADDRESS_HINT,
      canSave: true,
    };
  }
  return {
    center: userLocation.status === UserLocationStatus.LOCATED ? userLocation.position : DEFAULT_MAP_CENTER,
    markers: [],
    address: HomeSetupLabel.NO_ADDRESS,
    addressHint: HomeSetupLabel.NO_ADDRESS_HINT,
    canSave: false,
  };
}

export function homeAddressOf(place: NativeDestination, detail: string): NativeDestination {
  const trimmedDetail: string = detail.trim();
  const baseAddress: string = baseAddressOf(place);
  return {
    name: HomeSetupLabel.HOME_NAME,
    address: trimmedDetail.length > 0 ? `${baseAddress} ${trimmedDetail}` : baseAddress,
    lat: place.lat,
    lng: place.lng,
  };
}

export async function saveHomeAddress(
  selection: DestinationSelection,
  detail: string,
  onSaved: () => void,
): Promise<void> {
  if (!selection.isSelected) {
    return;
  }
  if (await writeHomeAddress(homeAddressOf(selection.destination, detail))) {
    onSaved();
    return;
  }
  notify.info(PlaceResultMessages.SAVE_FAILED);
}
