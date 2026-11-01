import { useEffect, useState } from "react";

/** 검색어 입력 상태 — 라우트 파라미터의 초기 검색어가 바뀌면 따라간다. */
export function useSearchKeyword(initialKeyword: string): { keyword: string; changeKeyword: (value: string) => void } {
  const [keyword, setKeyword] = useState(initialKeyword);

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  return { keyword, changeKeyword: setKeyword };
}
