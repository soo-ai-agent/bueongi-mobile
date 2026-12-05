import { useEffect, useState } from "react";

export function useSearchKeyword(initialKeyword: string) {
  const [keyword, setKeyword] = useState(initialKeyword);

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  return { keyword, changeKeyword: setKeyword };
}
