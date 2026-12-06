import { useState } from "react";

export interface PlaceKeyword {
  keyword: string;
  trimmedKeyword: string;
  canClearKeyword: boolean;
  changeKeyword: (keyword: string) => void;
  clearKeyword: () => void;
}

export function usePlaceKeyword(initialKeyword: string): PlaceKeyword {
  const [keyword, changeKeyword] = useState<string>(initialKeyword);
  const clearKeyword = (): void => changeKeyword("");

  return { keyword, trimmedKeyword: keyword.trim(), canClearKeyword: keyword.length > 0, changeKeyword, clearKeyword };
}
