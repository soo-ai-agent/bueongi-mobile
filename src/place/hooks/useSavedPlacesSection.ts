import {
  addSavedPlace, EMPTY_PLACE, MAX_SAVED_PLACES, removeSavedPlace, setPlace, updateSavedPlaceMeta
} from "../api/placeStorage";
import type { SavedPlace } from "../types/place";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavePlaceResult, savedPlaceLimitMessage } from "../enums/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";
import { useSavedPlaceList } from "./useSavedPlaceList";
import { useSavedPlaceForm } from "./useSavedPlaceForm";

export function useSavedPlacesSection() {
  const { savedPlaces, replaceSavedPlaces } = useSavedPlaceList();
  const savedPlaceForm = useSavedPlaceForm();
  const { form, openEditForm, closeForm, changeFormIcon, changeFormLabel } = savedPlaceForm;

  const canAdd = savedPlaces.length < MAX_SAVED_PLACES;

  const openAddForm = () => {
    if (!canAdd) {
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACES));
      return;
    }
    savedPlaceForm.openAddForm();
  };

  const notifyIfNotSaved = (result: SavePlaceResult) => {
    if (result === SavePlaceResult.CHANGED_NOT_SAVED) {
      notify.info(PlaceResultMessages.CHANGE_NOT_SAVED);
    }
  };

  const submitForm = async () => {
    const label = form.label.trim();
    if (label === "") {
      notify.info(PlaceResultMessages.LABEL_REQUIRED);
      return;
    }
    const icon = savedPlaceForm.trimmedIcon();
    const outcome =
      form.mode === SavedPlaceFormMode.EDIT
        ? await updateSavedPlaceMeta(form.savedPlaceId, icon, label)
        : await addSavedPlace(icon, label);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result);
    closeForm();
  };

  const removeSavedPlaceById = async (savedPlaceId: string) => {
    const outcome = await removeSavedPlace(savedPlaceId);
    replaceSavedPlaces(outcome.savedPlaces);
    notifyIfNotSaved(outcome.result);
    closeForm();
  };

  const clearPlace = async (savedPlace: SavedPlace) => {
    const outcome = await setPlace(savedPlace.id, EMPTY_PLACE);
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
