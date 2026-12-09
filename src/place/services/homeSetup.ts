import { UserLocationStatus } from "../../common/enums/location";
import { notify } from "../../common/lib/notify";
import type { LatLng, NativeDestination, UserLocation, DestinationPick } from "../../common/types/types";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";
import type { MapCenterPick } from "../../map/types/map";
import { writeHomeAddress } from "../api/placeStorage";
import { HomeSetupLabel } from "../enums/homeSetup";
import { PlaceResultMessages } from "../enums/place";
import type { HomeSetupPick, HomeSetupView } from "../types/place";

const CURRENT_LOCATION_MAP_KEY: string = "current";

export function getHomeSetupCenter(destinationPick: DestinationPick, userLocation: UserLocation): LatLng {
  if (destinationPick.isPicked) {
    return destinationPick.destination;
  }
  if (userLocation.status === UserLocationStatus.LOCATED) {
    return userLocation.position;
  }
  return DEFAULT_MAP_CENTER;
}

export function getHomeSetupMapKey(destinationPick: DestinationPick): string {
  if (!destinationPick.isPicked) {
    return CURRENT_LOCATION_MAP_KEY;
  }
  return `${destinationPick.destination.lat},${destinationPick.destination.lng}`;
}

export function getHomeSetupSearchText(destinationPick: DestinationPick): string {
  if (destinationPick.isPicked) {
    return destinationPick.destination.name;
  }
  return HomeSetupLabel.SEARCH_PLACEHOLDER;
}

function canSavePick(pick: HomeSetupPick): pick is { isPicked: true; center: MapCenterPick } {
  return pick.isPicked && pick.center.address.length > 0;
}

export function getHomeSetupView(pick: HomeSetupPick): HomeSetupView {
  if (!pick.isPicked) {
    return { address: HomeSetupLabel.ADDRESS_LOADING, addressHint: HomeSetupLabel.ADDRESS_HINT, canSave: false };
  }
  if (!canSavePick(pick)) {
    return { address: HomeSetupLabel.ADDRESS_FAILED, addressHint: HomeSetupLabel.ADDRESS_FAILED_HINT, canSave: false };
  }
  return { address: pick.center.address, addressHint: HomeSetupLabel.ADDRESS_HINT, canSave: true };
}

function getAddressWithDetail(address: string, detail: string): string {
  const trimmedDetail: string = detail.trim();
  if (trimmedDetail.length > 0) {
    return `${address} ${trimmedDetail}`;
  }
  return address;
}

export function getHomeAddress(center: MapCenterPick, detail: string): NativeDestination {
  return {
    name: HomeSetupLabel.HOME_NAME,
    address: getAddressWithDetail(center.address, detail),
    lat: center.lat,
    lng: center.lng,
  };
}

export async function saveHomeAddress(pick: HomeSetupPick, detail: string, onSaved: () => void): Promise<void> {
  if (!canSavePick(pick)) {
    return;
  }

  const home: NativeDestination = getHomeAddress(pick.center, detail);
  const isSaved: boolean = await writeHomeAddress(home);

  if (isSaved) {
    onSaved();
    return;
  }
  notify.information(PlaceResultMessages.SAVE_FAILED);
}
