import { useRef, useState } from "react";
import type { RefObject } from "react";
import { saveHomeAddress } from "../services/homeSetup";
import type { HomeSetupPick } from "../types/place";

export interface HomeSetupForm {
  detail: string;
  changeDetail: (detail: string) => void;
  save: () => Promise<void>;
}

export function useHomeSetupForm(pick: HomeSetupPick, onSaved: () => void): HomeSetupForm {
  const [detail, changeDetail] = useState<string>("");
  const isSavingRef: RefObject<boolean> = useRef<boolean>(false);

  const save = async (): Promise<void> => {
    if (isSavingRef.current) {
      return;
    }
    isSavingRef.current = true;
    try {
      await saveHomeAddress(pick, detail, onSaved);
    } finally {
      isSavingRef.current = false;
    }
  };

  return { detail, changeDetail, save };
}
