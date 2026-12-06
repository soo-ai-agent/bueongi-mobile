import { useRef, useState } from "react";
import type { RefObject } from "react";
import { saveHomeAddress } from "../services/homeSetup";
import type { DestinationSelection } from "../types/place";

export interface HomeSetupForm {
  detail: string;
  changeDetail: (detail: string) => void;
  save: () => Promise<void>;
}

export function useHomeSetupForm(selection: DestinationSelection, onSaved: () => void): HomeSetupForm {
  const [detail, changeDetail] = useState<string>("");
  const isSavingRef: RefObject<boolean> = useRef<boolean>(false);

  const save = async (): Promise<void> => {
    if (isSavingRef.current) {
      return;
    }
    isSavingRef.current = true;
    try {
      await saveHomeAddress(selection, detail, onSaved);
    } finally {
      isSavingRef.current = false;
    }
  };

  return { detail, changeDetail, save };
}
