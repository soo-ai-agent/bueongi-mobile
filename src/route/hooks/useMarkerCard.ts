import { useState } from "react";

export interface MarkerCard {
  height: number;
  isOpen: boolean;
  changeHeight: (height: number) => void;
}

export function useMarkerCard(): MarkerCard {
  const [height, setHeight] = useState(0);

  return { height, isOpen: height > 0, changeHeight: setHeight };
}
