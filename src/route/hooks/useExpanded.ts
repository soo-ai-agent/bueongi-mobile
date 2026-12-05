import { useState } from "react";

export interface Expanded {
  isExpanded: boolean;
  toggle: () => void;
}

export function useExpanded(): Expanded {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const toggle = (): void => {
    setIsExpanded((previous) => !previous);
  };

  return { isExpanded, toggle };
}
