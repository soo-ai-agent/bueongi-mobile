import type { NativeDestination } from "../../common/types/types";
import type { SavedPlacesLoadStatus, SavePlaceResult, StoredSavedPlacesStatus } from "../enums/place";
import type { SavedPlaceFormMode } from "../enums/savedPlaceForm";

export interface SavedPlace {
  id: string;
  icon: string;
  label: string;
  place: NativeDestination;
}

export interface LegacyPlace {
  id: string;
  place: NativeDestination;
}

export type StoredSavedPlaces =
  | { status: StoredSavedPlacesStatus.STORED; savedPlaces: SavedPlace[] }
  | { status: StoredSavedPlacesStatus.MISSING }
  | { status: StoredSavedPlacesStatus.UNREADABLE };

export type StoredLegacyPlaces = { isReadable: false } | { isReadable: true; legacyPlaces: LegacyPlace[] };

export type StoredRecentDestinations = { isReadable: false } | { isReadable: true; destinations: NativeDestination[] };

export type SavedPlacesLoad =
  | { status: SavedPlacesLoadStatus.LOADED; savedPlaces: SavedPlace[] }
  | { status: SavedPlacesLoadStatus.UNREADABLE };

export type SavedPlacesOutcome =
  | { result: SavePlaceResult.LIST_UNREADABLE }
  | {
    result: SavePlaceResult.SAVED | SavePlaceResult.CHANGED_NOT_SAVED | SavePlaceResult.LIMIT_REACHED;
    savedPlaces: SavedPlace[];
  };

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: NativeDestination };

export type SavedPlaceFormValue =
  | { mode: SavedPlaceFormMode.CLOSED; icon: string; label: string }
  | { mode: SavedPlaceFormMode.ADD; icon: string; label: string }
  | { mode: SavedPlaceFormMode.EDIT; savedPlaceId: string; icon: string; label: string };

export type SavedPlaceFormInput = Pick<SavedPlaceFormValue, "icon" | "label">;

export interface SavedPlaceRow {
  savedPlace: SavedPlace;
  isRegistered: boolean;
  isEditing: boolean;
  valueText: string;
  registerLabel: string;
}

export interface PlaceSearchModeView {
  placeholder: string;
  saveLabel: string;
  isSavingPlace: boolean;
  initialKeyword: string;
}
