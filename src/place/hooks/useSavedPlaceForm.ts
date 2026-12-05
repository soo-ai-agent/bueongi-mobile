import { useState } from "react";
import type { SavedPlace } from "../types/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";

const DEFAULT_FORM_ICON = "📍";

interface SavedPlaceFormState {
  mode: SavedPlaceFormMode;
  savedPlaceId: string;
  icon: string;
  label: string;
}

const CLOSED_FORM: SavedPlaceFormState = {
  mode: SavedPlaceFormMode.CLOSED, savedPlaceId: "", icon: DEFAULT_FORM_ICON, label: ""
};

export function useSavedPlaceForm() {
  const [form, setForm] = useState(CLOSED_FORM);

  const openAddForm = () => {
    setForm({ ...CLOSED_FORM, mode: SavedPlaceFormMode.ADD });
  };

  const openEditForm = (savedPlace: SavedPlace) => {
    setForm({
      mode: SavedPlaceFormMode.EDIT, savedPlaceId: savedPlace.id, icon: savedPlace.icon,
      label: savedPlace.label
    });
  };

  const closeForm = () => {
    setForm(CLOSED_FORM);
  };

  const changeFormIcon = (icon: string) => {
    setForm((previous) => ({ ...previous, icon }));
  };

  const changeFormLabel = (label: string) => {
    setForm((previous) => ({ ...previous, label }));
  };

  const trimmedIcon = () => {
    const icon = form.icon.trim();
    if (icon === "") {
      return DEFAULT_FORM_ICON;
    }
    return icon;
  };

  return { form, openAddForm, openEditForm, closeForm, changeFormIcon, changeFormLabel, trimmedIcon };
}
