import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult, savedPlaceLimitMessage } from "../enums/place";
import {
  changeLabelOf, DEFAULT_SAVED_PLACE_ICON, registerLabelOf, SavedPlaceFormMode, SavedPlaceLabel
} from "../enums/savedPlaceForm";
import { isRegistered } from "../lib/savedPlace";
import type { SavedPlace, SavedPlaceFormValue, SavedPlaceRow, SavedPlacesOutcome } from "../types/place";
import { addSavedPlace, MAX_SAVED_PLACES, updateSavedPlaceMeta } from "./savedPlaces";

type OpenSavedPlaceForm = Exclude<SavedPlaceFormValue, { mode: SavedPlaceFormMode.CLOSED }>;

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

export function isSameSavedPlaceForm(form: SavedPlaceFormValue, other: SavedPlaceFormValue): boolean {
  if (form.mode === SavedPlaceFormMode.EDIT && other.mode === SavedPlaceFormMode.EDIT) {
    return form.savedPlaceId === other.savedPlaceId;
  }
  return form.mode === other.mode;
}

function savedPlaceRowOf(savedPlace: SavedPlace, form: SavedPlaceFormValue): SavedPlaceRow {
  const isEditing: boolean = form.mode === SavedPlaceFormMode.EDIT && form.savedPlaceId === savedPlace.id;
  if (isRegistered(savedPlace)) {
    return {
      savedPlace, isRegistered: true, isEditing, valueText: savedPlace.place.address,
      registerLabel: changeLabelOf(savedPlace.label)
    };
  }
  return {
    savedPlace, isRegistered: false, isEditing, valueText: SavedPlaceLabel.NOT_REGISTERED,
    registerLabel: registerLabelOf(savedPlace.label)
  };
}

export function savedPlaceRowsOf(savedPlaces: SavedPlace[], form: SavedPlaceFormValue): SavedPlaceRow[] {
  const rows: SavedPlaceRow[] = [];
  for (const savedPlace of savedPlaces) {
    rows.push(savedPlaceRowOf(savedPlace, form));
  }
  return rows;
}

export function applySavedPlacesOutcome(
  outcome: SavedPlacesOutcome, notSavedMessage: PlaceResultMessages, onChanged: (savedPlaces: SavedPlace[]) => void
): boolean {
  switch (outcome.result) {
    case SavePlaceResult.LIST_UNREADABLE:
      notify.info(PlaceResultMessages.LIST_UNREADABLE);
      return false;
    case SavePlaceResult.SAVED:
      onChanged(outcome.savedPlaces);
      return true;
    case SavePlaceResult.CHANGED_NOT_SAVED:
      onChanged(outcome.savedPlaces);
      notify.info(notSavedMessage);
      return true;
    case SavePlaceResult.LIMIT_REACHED:
      onChanged(outcome.savedPlaces);
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACES));
      return true;
    default: {
      const unhandled: never = outcome;
      return unhandled;
    }
  }
}

function saveOpenForm(form: OpenSavedPlaceForm, icon: string, label: string): Promise<SavedPlacesOutcome> {
  switch (form.mode) {
    case SavedPlaceFormMode.ADD:
      return addSavedPlace(icon, label);
    case SavedPlaceFormMode.EDIT:
      return updateSavedPlaceMeta(form.savedPlaceId, icon, label);
    default: {
      const unhandled: never = form;
      return unhandled;
    }
  }
}

export async function submitSavedPlaceForm(
  form: SavedPlaceFormValue, onChanged: (savedPlaces: SavedPlace[]) => void
): Promise<boolean> {
  if (form.mode === SavedPlaceFormMode.CLOSED) {
    return false;
  }
  const label: string = savedPlaceLabelOf(form.label);
  if (label === "") {
    notify.info(PlaceResultMessages.LABEL_REQUIRED);
    return false;
  }
  const outcome: SavedPlacesOutcome = await saveOpenForm(form, savedPlaceIconOf(form.icon), label);
  return applySavedPlacesOutcome(outcome, PlaceResultMessages.CHANGE_NOT_SAVED, onChanged);
}
