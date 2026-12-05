import { useEffect, useState } from "react";

export interface SearchKeyword {
  keyword: string;
  changeKeyword: (keyword: string) => void;
}

export function useSearchKeyword(initialKeyword: string): SearchKeyword {
  const [keyword, setKeyword] = useState<string>(initialKeyword);

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  return { keyword, changeKeyword: setKeyword };
}
