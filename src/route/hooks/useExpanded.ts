import { useState } from "react";

export function useExpanded() {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggle = () => {
    setIsExpanded((previous) => !previous);
  };

  return { isExpanded, toggle };
}
