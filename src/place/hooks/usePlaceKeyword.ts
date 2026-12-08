import { useState } from "react";

export interface PlaceKeyword {
  keyword: string;
  trimmedKeyword: string;
  canClearKeyword: boolean;
  changeKeyword: (keyword: string) => void;
  clearKeyword: () => void;
}

/**
 * 장소 검색어 입력을 갖고 있습니다.
 *
 * @param initialKeyword 처음에 채울 검색어
 * @returns 검색어, 공백을 뺀 검색어와 변경, 지우기 함수
 */
export function usePlaceKeyword(initialKeyword: string): PlaceKeyword {
  const [keyword, changeKeyword] = useState<string>(initialKeyword);
  const clearKeyword = (): void => changeKeyword("");
  const trimmedKeyword: string = keyword.trim();
  const canClearKeyword: boolean = keyword.length > 0;

  return { keyword, trimmedKeyword, canClearKeyword, changeKeyword, clearKeyword };
}
