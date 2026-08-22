import { useState } from "react";

export interface Expanded {
  expanded: boolean;
  toggle: () => void;
}

/** 접었다 펴는 안내에 쓰는 상태 — 화면·컴포넌트가 직접 useState 를 두지 않게 한다. */
export function useExpanded(): Expanded {
  const [expanded, setExpanded] = useState(false);

  const toggle = (): void => {
    setExpanded((previous) => !previous);
  };

  return { expanded, toggle };
}
