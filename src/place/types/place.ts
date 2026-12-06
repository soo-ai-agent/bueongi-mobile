import type { MapMarker } from "../../common/types/map";
import type { LatLng, NativeDestination } from "../../common/types/types";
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

export interface HomeSetupView {
  center: LatLng;
  markers: MapMarker[];
  address: string;
  addressHint: string;
  canSave: boolean;
}
