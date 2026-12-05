import { useState } from "react";

export function useMarkerCard() {
  const [height, setHeight] = useState(0);

  return { height, isOpen: height > 0, changeHeight: setHeight };
}
