import {
  addSavedPlace, EMPTY_PLACE, MAX_SAVED_PLACES, removeSavedPlace, type SavedPlacesOutcome,
  setPlace, updateSavedPlaceMeta
} from "../api/placeStorage";
import type { SavedPlace } from "../types/place";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult, savedPlaceLimitMessage } from "../enums/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";
import { useSavedPlaceList, type SavedPlaceList } from "./useSavedPlaceList";
import { useSavedPlaceForm, type SavedPlaceForm, type SavedPlaceFormState } from "./useSavedPlaceForm";

export interface SavedPlacesSectionState {
  savedPlaces: SavedPlace[];
  form: SavedPlaceFormState;
  canAdd: boolean;
  openAddForm: () => void;
  openEditForm: (savedPlace: SavedPlace) => void;
  cancelForm: () => void;
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  submitForm: () => Promise<void>;
  removeSavedPlaceById: (savedPlace: SavedPlace) => Promise<void>;
  clearPlace: (savedPlace: SavedPlace) => Promise<void>;
}

/** 저장한 장소 구역의 조립 훅 — 목록과 폼을 연결하고, 한도 가드·저장 호출·미저장 알림을 맡는다. */
export function useSavedPlacesSection(): SavedPlacesSectionState {
  const { savedPlaces, replaceSavedPlaces }: SavedPlaceList = useSavedPlaceList();
  const form: SavedPlaceForm = useSavedPlaceForm();

  const canAdd: boolean = savedPlaces.length < MAX_SAVED_PLACES;

  const openAddForm = (): void => {
    if (!canAdd) {
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACES));
      return;
    }
    form.openAddForm();
  };

  const notifyIfNotSaved = (result: SavePlaceResult): void => {
    if (result === SavePlaceResult.CHANGED_NOT_SAVED) {
      notify.info(PlaceResultMessages.CHANGE_NOT_SAVED);
    }
  };

  const submitForm = async (): Promise<void> => {
    const label: string = form.form.label.trim();
    if (label === "") {
      notify.info(PlaceResultMessages.LABEL_REQUIRED);
      return;
    }
    const icon: string = form.trimmedIcon();
    let outcome: SavedPlacesOutcome;
    if (form.form.mode === SavedPlaceFormMode.EDIT) {
      outcome = await updateSavedPlaceMeta(form.form.savedPlaceId, icon, label);
    } else {
      outcome = await addSavedPlace(icon, label);
    }
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result);
    form.closeForm();
  };

  const removeSavedPlaceById = async (savedPlace: SavedPlace): Promise<void> => {
    const outcome: SavedPlacesOutcome = await removeSavedPlace(savedPlace.id);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result);
    form.closeForm();
  };

  const clearPlace = async (savedPlace: SavedPlace): Promise<void> => {
    const outcome: SavedPlacesOutcome = await setPlace(savedPlace.id, EMPTY_PLACE);
    replaceSavedPlaces(outcome.savedPlaces);
    if (outcome.result === SavePlaceResult.CHANGED_NOT_SAVED) {
      notify.info(PlaceResultMessages.CLEAR_NOT_SAVED);
    }
  };

  return {
    savedPlaces, form: form.form, canAdd, openAddForm, openEditForm: form.openEditForm,
    cancelForm: form.closeForm, changeFormIcon: form.changeFormIcon, changeFormLabel: form.changeFormLabel,
    submitForm, removeSavedPlaceById, clearPlace
  };
}
