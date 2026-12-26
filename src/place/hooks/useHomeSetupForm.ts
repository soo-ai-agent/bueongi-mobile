import { useRef, useState } from "react";
import type { RefObject } from "react";
import { getHomeDetail, saveHomeAddress } from "../services/homeSetup";
import type { DetailInput, HomeAddress, HomeSetupPick } from "../types/place";

export interface HomeSetupForm {
  detail: string;
  saveDetail: (detail: string) => void;
  save: () => Promise<void>;
}

const NOT_TYPED: DetailInput = { isTyped: false };

/**
 * 집 상세 주소 입력을 갖고, 집 주소를 저장합니다. 적기 전에는 저장된 상세 주소를 보여 줍니다.
 *
 * @param pick 지도에서 고른 위치
 * @param homeAddress 저장된 집 주소
 * @param onSaved 저장이 끝나면 부를 함수
 * @returns 상세 주소와 변경, 저장 함수
 */
export function useHomeSetupForm(pick: HomeSetupPick, homeAddress: HomeAddress, onSaved: () => void): HomeSetupForm {
  const [input, setInput] = useState<DetailInput>(NOT_TYPED);
  const isSavingRef: RefObject<boolean> = useRef<boolean>(false);
  const detail: string = getHomeDetail(input, pick, homeAddress);
  const saveDetail = (text: string): void => setInput({ isTyped: true, text });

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

  return { detail, saveDetail, save };
}
