import type { NativeDestination } from "../../common/types/types";
import type { MapCenterPick } from "../../map/types/map";
import type { HomeAddressStatus } from "../enums/place";

export type StoredHomeAddress =
  | { status: HomeAddressStatus.NONE }
  | { status: HomeAddressStatus.REGISTERED; place: NativeDestination };

export type HomeAddress = { status: HomeAddressStatus.LOADING } | StoredHomeAddress;

export interface RecentDestination extends NativeDestination {
  visitedAt: number;
}

export interface RecentPlace extends NativeDestination {
  visitedLabel: string;
}

export type StoredRecentDestinations = { isReadable: false } | { isReadable: true; destinations: RecentDestination[] };

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: NativeDestination };

export interface PlaceSearchModeView {
  placeholder: string;
  initialKeyword: string;
}

export type HomeSetupPick = { isPicked: false } | { isPicked: true; center: MapCenterPick };

export interface HomeSetupView {
  address: string;
  addressHint: string;
  canSave: boolean;
}
