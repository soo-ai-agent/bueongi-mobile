import type { NativeDestination } from "../../common/types/types";
import type { HomeAddressStatus } from "../enums/place";

export type StoredHomeAddress =
  | { status: HomeAddressStatus.NONE }
  | { status: HomeAddressStatus.REGISTERED; place: NativeDestination };

export type HomeAddress = { status: HomeAddressStatus.LOADING } | StoredHomeAddress;

export type StoredRecentDestinations = { isReadable: false } | { isReadable: true; destinations: NativeDestination[] };

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: NativeDestination };

export interface PlaceSearchModeView {
  placeholder: string;
  isSavingHome: boolean;
  initialKeyword: string;
}
