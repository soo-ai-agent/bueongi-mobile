import { useRef } from "react";
import type { RefObject } from "react";
import type { SavedPlace, SavedPlaceFormValue, SavedPlaceRow, SavedPlacesOutcome } from "../types/place";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, savedPlaceLimitMessage } from "../enums/place";
import { applySavedPlacesOutcome, savedPlaceRowsOf, submitSavedPlaceForm } from "../services/savedPlaceForm";
import { EMPTY_PLACE, hasSavedPlaceRoom, MAX_SAVED_PLACES, removeSavedPlace, setPlace } from "../services/savedPlaces";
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
  const { savedPlaces, isLoaded, replaceSavedPlaces }: SavedPlaceList = useSavedPlaceList();
  const savedPlaceForm: SavedPlaceFormState = useSavedPlaceForm();
  const { form, openEditForm, closeForm, closeFormIfSame, changeFormIcon, changeFormLabel }: SavedPlaceFormState =
    savedPlaceForm;

  const isSubmittingRef: RefObject<boolean> = useRef<boolean>(false);

  const canAdd: boolean = isLoaded && hasSavedPlaceRoom(savedPlaces.length);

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

  const submitForm = async (): Promise<void> => {
    if (isSubmittingRef.current) {
      return;
    }
    isSubmittingRef.current = true;
    try {
      const isSubmitted: boolean = await submitSavedPlaceForm(form, replaceSavedPlaces);
      if (isSubmitted) {
        closeFormIfSame(form);
      }
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const removeSavedPlaceById = async (savedPlaceId: string): Promise<void> => {
    const outcome: SavedPlacesOutcome = await removeSavedPlace(savedPlaceId);
    if (applySavedPlacesOutcome(outcome, PlaceResultMessages.CHANGE_NOT_SAVED, replaceSavedPlaces)) {
      closeFormIfSame(form);
    }
  };

  const clearPlace = async (savedPlace: SavedPlace): Promise<void> => {
    const outcome: SavedPlacesOutcome = await setPlace(savedPlace.id, EMPTY_PLACE);
    applySavedPlacesOutcome(outcome, PlaceResultMessages.CLEAR_NOT_SAVED, replaceSavedPlaces);
  };

  const rows: SavedPlaceRow[] = savedPlaceRowsOf(savedPlaces, form);

  return {
    rows, form, canAdd, openAddForm, toggleEditForm, closeForm, changeFormIcon, changeFormLabel,
    submitForm, removeSavedPlaceById, clearPlace
  };
}
