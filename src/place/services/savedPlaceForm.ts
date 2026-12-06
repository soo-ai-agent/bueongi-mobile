import { changeLabelOf, registerLabelOf, SavedPlaceFormMode, SavedPlaceLabel } from "../enums/savedPlaceForm";
import { isRegistered } from "../lib/savedPlace";
import type { SavedPlace, SavedPlaceFormValue, SavedPlaceRow } from "../types/place";

export const DEFAULT_SAVED_PLACE_ICON: string = "📍";

export function savedPlaceIconOf(formIcon: string): string {
  const icon: string = formIcon.trim();
  if (icon === "") {
    return DEFAULT_SAVED_PLACE_ICON;
  }
  return icon;
}

export function savedPlaceLabelOf(formLabel: string): string {
  return formLabel.trim();
}

export function savedPlaceRowOf(savedPlace: SavedPlace, form: SavedPlaceFormValue): SavedPlaceRow {
  const isEditing: boolean = form.mode === SavedPlaceFormMode.EDIT && form.savedPlaceId === savedPlace.id;
  if (isRegistered(savedPlace)) {
    return {
      savedPlace, isSet: true, isEditing, valueText: savedPlace.place.address,
      registerLabel: changeLabelOf(savedPlace.label)
    };
  }
  return {
    savedPlace, isSet: false, isEditing, valueText: SavedPlaceLabel.NOT_REGISTERED,
    registerLabel: registerLabelOf(savedPlace.label)
  };
}
