import { useRef } from "react";
import type { RefObject } from "react";
import type { SavedPlace, SavedPlaceRow, SavedPlacesOutcome } from "../types/place";
import { PlaceResultMessages, SavedPlaceListStatus } from "../enums/place";
import { applySavedPlacesOutcome, submitSavedPlaceForm } from "../services/savedPlaceForm";
import { EMPTY_PLACE, hasSavedPlaceRoom, removeSavedPlace, setPlace } from "../services/savedPlaces";
import type { SavedPlaceList } from "./useSavedPlaceList";
import type { SavedPlaceFormState } from "./useSavedPlaceForm";

export interface SavedPlaceChanges {
  canAdd: boolean;
  isFull: boolean;
  toggleEditForm: (row: SavedPlaceRow) => void;
  submitForm: () => Promise<void>;
  removeSavedPlaceById: (savedPlaceId: string) => Promise<void>;
  clearPlace: (savedPlace: SavedPlace) => Promise<void>;
}

export function useSavedPlaceChanges(
  { savedPlaces, listStatus, replaceSavedPlaces }: SavedPlaceList,
  savedPlaceForm: SavedPlaceFormState,
): SavedPlaceChanges {
  const { form, openEditForm, closeForm, closeFormIfSame }: SavedPlaceFormState = savedPlaceForm;

  const isSubmittingRef: RefObject<boolean> = useRef<boolean>(false);

  const isLoaded: boolean = listStatus === SavedPlaceListStatus.LOADED;
  const canAdd: boolean = isLoaded && hasSavedPlaceRoom(savedPlaces.length);
  const isFull: boolean = isLoaded && !canAdd;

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

  return { canAdd, isFull, toggleEditForm, submitForm, removeSavedPlaceById, clearPlace };
}
