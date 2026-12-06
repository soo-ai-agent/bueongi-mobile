import type { NativeDestination } from "../../common/types/types";
import type { SavedPlaceFormMode } from "../enums/savedPlaceForm";

export interface SavedPlace {
  id: string;
  icon: string;
  label: string;
  place: NativeDestination;
}

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: NativeDestination };

export type SavedPlaceFormValue =
  | { mode: SavedPlaceFormMode.CLOSED | SavedPlaceFormMode.ADD; icon: string; label: string }
  | { mode: SavedPlaceFormMode.EDIT; savedPlaceId: string; icon: string; label: string };

export interface SavedPlaceRow {
  savedPlace: SavedPlace;
  isSet: boolean;
  isEditing: boolean;
  valueText: string;
  registerLabel: string;
}
