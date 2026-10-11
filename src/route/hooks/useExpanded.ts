import { useState } from "react";

export interface Expanded {
  expanded: boolean;
  toggle: () => void;
}

export function useExpanded(): Expanded {
  const [expanded, setExpanded] = useState(false);

  const toggle = (): void => {
    setExpanded((previous) => !previous);
  };

  return { expanded, toggle };
}
