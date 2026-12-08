import { useRef, useState } from "react";
import type { RefObject } from "react";
import { saveHomeAddress } from "../services/homeSetup";
import type { HomeSetupPick } from "../types/place";

export interface HomeSetupForm {
  detail: string;
  changeDetail: (detail: string) => void;
  save: () => Promise<void>;
}

/**
 * 집 상세 주소 입력을 갖고, 집 주소를 저장합니다.
 *
 * @param pick 지도에서 고른 위치
 * @param onSaved 저장이 끝나면 부를 함수
 * @returns 상세 주소와 변경, 저장 함수
 */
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
