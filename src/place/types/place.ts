import type { NativeDestination } from "../../common/types/types";
import type { MapCenterPick } from "../../map/types/map";
import type { HomeAddressStatus } from "../enums/place";

export type StoredHomeAddress =
  | { status: HomeAddressStatus.NONE }
  | { status: HomeAddressStatus.SAVED; place: NativeDestination };

export type HomeAddress = { status: HomeAddressStatus.LOADING } | StoredHomeAddress;

export interface PlaceSearchModeView {
  placeholder: string;
  initialKeyword: string;
}

export type HomeSetupPick = { isPicked: false } | { isPicked: true; center: MapCenterPick };

export type DetailInput = { isTyped: false } | { isTyped: true; text: string };

export interface HomeSetupView {
  address: string;
  addressHint: string;
  canSave: boolean;
}
