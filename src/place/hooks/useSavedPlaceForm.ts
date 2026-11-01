import { useState } from "react";
import type { SavedPlace } from "../types/place";
import { SavedPlaceFormMode } from "../enums/savedPlaceForm";

const DEFAULT_FORM_ICON: string = "📍";

export interface SavedPlaceFormState {
  mode: SavedPlaceFormMode;
  savedPlaceId: string;
  icon: string;
  label: string;
}

const CLOSED_FORM: SavedPlaceFormState = {
  mode: SavedPlaceFormMode.CLOSED, savedPlaceId: "", icon: DEFAULT_FORM_ICON, label: ""
};

export interface SavedPlaceForm {
  form: SavedPlaceFormState;
  openAddForm: () => void;
  openEditForm: (savedPlace: SavedPlace) => void;
  closeForm: () => void;
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  trimmedIcon: () => string;
}

/** 저장한 장소 추가·수정 폼의 입력 상태 하나만 책임진다. */
export function useSavedPlaceForm(): SavedPlaceForm {
  const [form, setForm] = useState<SavedPlaceFormState>(CLOSED_FORM);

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
