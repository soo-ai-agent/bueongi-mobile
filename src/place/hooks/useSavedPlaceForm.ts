import { useState } from "react";
import type { SavedPlace } from "../types/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";

const DEFAULT_FORM_ICON: string = "📍";

export interface SavedPlaceFormValue {
  mode: SavedPlaceFormMode;
  savedPlaceId: string;
  icon: string;
  label: string;
}

const CLOSED_FORM: SavedPlaceFormValue = {
  mode: SavedPlaceFormMode.CLOSED, savedPlaceId: "", icon: DEFAULT_FORM_ICON, label: ""
};

export interface SavedPlaceFormState {
  form: SavedPlaceFormValue;
  openAddForm: () => void;
  openEditForm: (savedPlace: SavedPlace) => void;
  closeForm: () => void;
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  trimmedIcon: () => string;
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

  const changeFormIcon = (icon: string): void => {
    setForm((previous) => ({ ...previous, icon }));
  };

  const changeFormLabel = (label: string): void => {
    setForm((previous) => ({ ...previous, label }));
  };

  const trimmedIcon = (): string => {
    const icon: string = form.icon.trim();
    if (icon === "") {
      return DEFAULT_FORM_ICON;
    }
    return icon;
  };

  return { form, openAddForm, openEditForm, closeForm, changeFormIcon, changeFormLabel, trimmedIcon };
}
