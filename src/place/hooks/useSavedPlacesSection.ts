import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  addSavedPlaceSlot, loadSavedPlaceSlots, MAX_SAVED_PLACE_SLOTS, removeSavedPlaceSlot,
  setSlotPlace, updateSavedPlaceSlotMeta
} from "../../common/lib/appData";
import type { SavedPlaceSlot } from "../../common/types/types";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, savedPlaceLimitMessage } from "../../common/enums/messages";
import { SavePlaceResult } from "../../common/enums/store";
import { SlotFormMode } from "../enums/savedPlaceForm";

const DEFAULT_FORM_ICON: string = "📍";

export interface SlotFormState {
  mode: SlotFormMode;
  slotId: string;
  icon: string;
  label: string;
}

const CLOSED_FORM: SlotFormState = {
  mode: SlotFormMode.CLOSED, slotId: "", icon: DEFAULT_FORM_ICON, label: ""
};

export interface SavedPlacesSectionState {
  slots: SavedPlaceSlot[];
  form: SlotFormState;
  canAdd: boolean;
  openAddForm: () => void;
  openEditForm: (slot: SavedPlaceSlot) => void;
  cancelForm: () => void;
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  submitForm: () => Promise<void>;
  removeSlot: (slot: SavedPlaceSlot) => Promise<void>;
  clearPlace: (slot: SavedPlaceSlot) => Promise<void>;
}

export function useSavedPlacesSection(): SavedPlacesSectionState {
  const [slots, setSlots] = useState<SavedPlaceSlot[]>([]);
  const [form, setForm] = useState<SlotFormState>(CLOSED_FORM);

  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void loadSavedPlaceSlots().then((loaded) => {
        if (active) {
          setSlots(loaded);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const openAddForm = (): void => {
    if (slots.length >= MAX_SAVED_PLACE_SLOTS) {
      notify.info(savedPlaceLimitMessage(MAX_SAVED_PLACE_SLOTS));
      return;
    }
    setForm({ mode: SlotFormMode.ADD, slotId: "", icon: DEFAULT_FORM_ICON, label: "" });
  };

  const openEditForm = (slot: SavedPlaceSlot): void => {
    setForm({ mode: SlotFormMode.EDIT, slotId: slot.id, icon: slot.icon, label: slot.label });
  };

  const cancelForm = (): void => {
    setForm(CLOSED_FORM);
  };

  const changeFormIcon = (icon: string): void => {
    setForm((prev) => ({ ...prev, icon }));
  };

  const changeFormLabel = (label: string): void => {
    setForm((prev) => ({ ...prev, label }));
  };

  const notifyIfNotPersisted = (result: SavePlaceResult): void => {
    if (result === SavePlaceResult.SAVED_NOT_PERSISTED) {
      notify.info(PlaceResultMessages.SLOT_CHANGE_NOT_PERSISTED);
    }
  };

  const submitForm = async (): Promise<void> => {
    const label: string = form.label.trim();
    if (label === "") {
      notify.info(PlaceResultMessages.SLOT_LABEL_REQUIRED);
      return;
    }
    let icon: string = form.icon.trim();
    if (icon === "") {
      icon = DEFAULT_FORM_ICON;
    }
    let outcome: { slots: SavedPlaceSlot[]; result: SavePlaceResult };
    if (form.mode === SlotFormMode.EDIT) {
      outcome = await updateSavedPlaceSlotMeta(form.slotId, icon, label);
    } else {
      outcome = await addSavedPlaceSlot(icon, label);
    }
    setSlots(outcome.slots);
    notifyIfNotPersisted(outcome.result);
    setForm(CLOSED_FORM);
  };

  const removeSlot = async (slot: SavedPlaceSlot): Promise<void> => {
    const outcome = await removeSavedPlaceSlot(slot.id);
    setSlots(outcome.slots);
    notifyIfNotPersisted(outcome.result);
    setForm(CLOSED_FORM);
  };

  const clearPlace = async (slot: SavedPlaceSlot): Promise<void> => {
    const outcome = await setSlotPlace(slot.id);
    setSlots(outcome.slots);
    if (outcome.result === SavePlaceResult.SAVED_NOT_PERSISTED) {
      notify.info(PlaceResultMessages.CLEAR_NOT_PERSISTED);
    }
  };

  return {
    slots, form, canAdd: slots.length < MAX_SAVED_PLACE_SLOTS, openAddForm, openEditForm,
    cancelForm, changeFormIcon, changeFormLabel, submitForm, removeSlot, clearPlace
  };
}
