import { useRef } from "react";
import type { RefObject } from "react";
import {
  addSavedPlace, EMPTY_PLACE, MAX_SAVED_PLACES, removeSavedPlace, setPlace, updateSavedPlaceMeta
} from "../api/placeStorage";
import type { SavedPlacesOutcome } from "../api/placeStorage";
import type { SavedPlace } from "../types/place";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult, savedPlaceLimitMessage } from "../enums/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";
import { savedPlaceIconOf, savedPlaceLabelOf } from "../services/savedPlaceForm";
import { useSavedPlaceList } from "./useSavedPlaceList";
import type { SavedPlaceList } from "./useSavedPlaceList";
import { useSavedPlaceForm } from "./useSavedPlaceForm";
import type { SavedPlaceFormState, SavedPlaceFormValue } from "./useSavedPlaceForm";

export interface SavedPlacesSectionState {
  savedPlaces: SavedPlace[];
  form: SavedPlaceFormValue;
  canAdd: boolean;
  openAddForm: () => void;
  openEditForm: (savedPlace: SavedPlace) => void;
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

  const canAdd: boolean = savedPlaces.length < MAX_SAVED_PLACES;

  const openAddForm = (): void => {
    if (!canAdd) {
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACES));
      return;
    }
    savedPlaceForm.openAddForm();
  };

  const notifyIfNotSaved = (result: SavePlaceResult): void => {
    if (result === SavePlaceResult.CHANGED_NOT_SAVED) {
      notify.info(PlaceResultMessages.CHANGE_NOT_SAVED);
    }
  };

  const saveForm = async (icon: string, label: string): Promise<void> => {
    const outcome: SavedPlacesOutcome =
      form.mode === SavedPlaceFormMode.EDIT
        ? await updateSavedPlaceMeta(form.savedPlaceId, icon, label)
        : await addSavedPlace(icon, label);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result);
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
    notifyIfNotSaved(outcome.result);
    closeForm();
  };

  const clearPlace = async (savedPlace: SavedPlace): Promise<void> => {
    const outcome: SavedPlacesOutcome = await setPlace(savedPlace.id, EMPTY_PLACE);
    replaceSavedPlaces(outcome.savedPlaces);
    if (outcome.result === SavePlaceResult.CHANGED_NOT_SAVED) {
      notify.info(PlaceResultMessages.CLEAR_NOT_SAVED);
    }
  };

  return {
    savedPlaces, form, canAdd, openAddForm, openEditForm, closeForm, changeFormIcon, changeFormLabel,
    submitForm, removeSavedPlaceById, clearPlace
  };
}
