import { UserLocationStatus } from "../../common/enums/location";
import { notify } from "../../common/lib/notify";
import type { LatLng, NativeDestination, UserLocation, DestinationSelection } from "../../common/types/types";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";
import type { MapCenterPick } from "../../map/types/map";
import { writeHomeAddress } from "../api/placeStorage";
import { HomeSetupLabel } from "../enums/homeSetup";
import { PlaceResultMessages } from "../enums/place";
import type { HomeSetupPick, HomeSetupView } from "../types/place";

const CURRENT_LOCATION_MAP_KEY: string = "current";

export function homeSetupCenterOf(selection: DestinationSelection, userLocation: UserLocation): LatLng {
  if (selection.isSelected) {
    return selection.destination;
  }
  return userLocation.status === UserLocationStatus.LOCATED ? userLocation.position : DEFAULT_MAP_CENTER;
}

export function homeSetupMapKeyOf(selection: DestinationSelection): string {
  if (!selection.isSelected) {
    return CURRENT_LOCATION_MAP_KEY;
  }
  return `${selection.destination.lat},${selection.destination.lng}`;
}

export function homeSetupSearchTextOf(selection: DestinationSelection): string {
  return selection.isSelected ? selection.destination.name : HomeSetupLabel.SEARCH_PLACEHOLDER;
}

function canSavePick(pick: HomeSetupPick): pick is { isPicked: true; center: MapCenterPick } {
  return pick.isPicked && pick.center.address.length > 0;
}

export function homeSetupViewOf(pick: HomeSetupPick): HomeSetupView {
  if (!pick.isPicked) {
    return { address: HomeSetupLabel.ADDRESS_LOADING, addressHint: HomeSetupLabel.ADDRESS_HINT, canSave: false };
  }
  if (!canSavePick(pick)) {
    return {
      address: HomeSetupLabel.ADDRESS_FAILED, addressHint: HomeSetupLabel.ADDRESS_FAILED_HINT, canSave: false
    };
  }
  return { address: pick.center.address, addressHint: HomeSetupLabel.ADDRESS_HINT, canSave: true };
}

export function homeAddressOf(center: MapCenterPick, detail: string): NativeDestination {
  const trimmedDetail: string = detail.trim();
  return {
    name: HomeSetupLabel.HOME_NAME,
    address: trimmedDetail.length > 0 ? `${center.address} ${trimmedDetail}` : center.address,
    lat: center.lat,
    lng: center.lng,
  };
}

export async function saveHomeAddress(pick: HomeSetupPick, detail: string, onSaved: () => void): Promise<void> {
  if (!canSavePick(pick)) {
    return;
  }
  const home: NativeDestination = homeAddressOf(pick.center, detail);
  if (await writeHomeAddress(home)) {
    onSaved();
    return;
  }
  notify.info(PlaceResultMessages.SAVE_FAILED);
}
