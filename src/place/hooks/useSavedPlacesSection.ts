import { useRef } from "react";
import type { RefObject } from "react";
import {
  addSavedPlace, EMPTY_PLACE, hasSavedPlaceRoom, MAX_SAVED_PLACES, removeSavedPlace, setPlace, updateSavedPlaceMeta
} from "../api/placeStorage";
import type { SavedPlacesOutcome } from "../api/placeStorage";
import type { SavedPlace, SavedPlaceFormValue, SavedPlaceRow } from "../types/place";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult, savedPlaceLimitMessage } from "../enums/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";
import { savedPlaceIconOf, savedPlaceLabelOf, savedPlaceRowOf } from "../services/savedPlaceForm";
import { useSavedPlaceList } from "./useSavedPlaceList";
import type { SavedPlaceList } from "./useSavedPlaceList";
import { useSavedPlaceForm } from "./useSavedPlaceForm";
import type { SavedPlaceFormState } from "./useSavedPlaceForm";

export interface SavedPlacesSectionState {
  rows: SavedPlaceRow[];
  form: SavedPlaceFormValue;
  canAdd: boolean;
  openAddForm: () => void;
  toggleEditForm: (row: SavedPlaceRow) => void;
  closeForm: () => void;
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  submitForm: () => Promise<void>;
  removeSavedPlaceById: (savedPlaceId: string) => Promise<void>;
  clearPlace: (savedPlace: SavedPlace) => Promise<void>;
}

export function useSavedPlacesSection(): SavedPlacesSectionState {
  const { savedPlaces, replaceSavedPlaces }: SavedPlaceList = useSavedPlaceList();
  const savedPlaceForm: SavedPlaceFormState = useSavedPlaceForm();
  const { form, openEditForm, closeForm, changeFormIcon, changeFormLabel }: SavedPlaceFormState = savedPlaceForm;

  const isSubmittingRef: RefObject<boolean> = useRef<boolean>(false);

  const canAdd: boolean = hasSavedPlaceRoom(savedPlaces.length);

  const openAddForm = (): void => {
    if (!canAdd) {
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACES));
      return;
    }
    savedPlaceForm.openAddForm();
  };

  const toggleEditForm = (row: SavedPlaceRow): void => {
    if (row.isEditing) {
      closeForm();
      return;
    }
    openEditForm(row.savedPlace);
  };

  const notifyIfNotSaved = (result: SavePlaceResult, message: PlaceResultMessages): void => {
    if (result === SavePlaceResult.CHANGED_NOT_SAVED) {
      notify.info(message);
    }
  };

  const saveByMode = (icon: string, label: string): Promise<SavedPlacesOutcome> => {
    switch (form.mode) {
      case SavedPlaceFormMode.EDIT:
        return updateSavedPlaceMeta(form.savedPlaceId, icon, label);
      case SavedPlaceFormMode.ADD:
      case SavedPlaceFormMode.CLOSED:
        return addSavedPlace(icon, label);
      default: {
        const unhandled: never = form;
        return unhandled;
      }
    }
  };

  const saveForm = async (icon: string, label: string): Promise<void> => {
    const outcome: SavedPlacesOutcome = await saveByMode(icon, label);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result, PlaceResultMessages.CHANGE_NOT_SAVED);
    if (outcome.result === SavePlaceResult.LIMIT_REACHED) {
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACES));
    }
    closeForm();
  };

  const submitForm = async (): Promise<void> => {
    if (isSubmittingRef.current) {
      return;
    }
    const label: string = savedPlaceLabelOf(form.label);
    if (label === "") {
      notify.info(PlaceResultMessages.LABEL_REQUIRED);
      return;
    }
    isSubmittingRef.current = true;
    try {
      await saveForm(savedPlaceIconOf(form.icon), label);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const removeSavedPlaceById = async (savedPlaceId: string): Promise<void> => {
    const outcome: SavedPlacesOutcome = await removeSavedPlace(savedPlaceId);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result, PlaceResultMessages.CHANGE_NOT_SAVED);
    closeForm();
  };

  const clearPlace = async (savedPlace: SavedPlace): Promise<void> => {
    const outcome: SavedPlacesOutcome = await setPlace(savedPlace.id, EMPTY_PLACE);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result, PlaceResultMessages.CLEAR_NOT_SAVED);
  };

  const rows: SavedPlaceRow[] = savedPlaces.map(
    (savedPlace: SavedPlace): SavedPlaceRow => savedPlaceRowOf(savedPlace, form),
  );

  return {
    rows, form, canAdd, openAddForm, toggleEditForm, closeForm, changeFormIcon, changeFormLabel,
    submitForm, removeSavedPlaceById, clearPlace
  };
}
