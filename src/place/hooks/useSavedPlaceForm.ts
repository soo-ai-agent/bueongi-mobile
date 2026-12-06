import { useState } from "react";
import type { SavedPlace, SavedPlaceFormValue } from "../types/place";
import { DEFAULT_SAVED_PLACE_ICON, SavedPlaceFormMode } from "../enums/savedPlaceForm";
import { isSameSavedPlaceForm } from "../services/savedPlaceForm";

const CLOSED_FORM: SavedPlaceFormValue = { mode: SavedPlaceFormMode.CLOSED, icon: DEFAULT_SAVED_PLACE_ICON, label: "" };

export interface SavedPlaceFormState {
  form: SavedPlaceFormValue;
  openAddForm: () => void;
  openEditForm: (savedPlace: SavedPlace) => void;
  closeForm: () => void;
  closeFormIfSame: (submitted: SavedPlaceFormValue) => void;
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
}

export function useSavedPlaceForm(): SavedPlaceFormState {
  const [form, setForm] = useState<SavedPlaceFormValue>(CLOSED_FORM);

  const openAddForm = (): void => {
    setForm({ ...CLOSED_FORM, mode: SavedPlaceFormMode.ADD });
  };

  const openEditForm = (savedPlace: SavedPlace): void => {
    setForm({
      mode: SavedPlaceFormMode.EDIT, savedPlaceId: savedPlace.id, icon: savedPlace.icon,
      label: savedPlace.label
    });
  };

  const closeForm = (): void => {
    setForm(CLOSED_FORM);
  };

  const closeFormIfSame = (submitted: SavedPlaceFormValue): void => {
    setForm((previous: SavedPlaceFormValue): SavedPlaceFormValue => {
      if (isSameSavedPlaceForm(previous, submitted)) {
        return CLOSED_FORM;
      }
      return previous;
    });
  };

  const changeFormIcon = (icon: string): void => {
    setForm((previous) => ({ ...previous, icon }));
  };

  const changeFormLabel = (label: string): void => {
    setForm((previous) => ({ ...previous, label }));
  };

  return { form, openAddForm, openEditForm, closeForm, closeFormIfSame, changeFormIcon, changeFormLabel };
}
