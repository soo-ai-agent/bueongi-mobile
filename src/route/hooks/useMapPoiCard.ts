import { useState } from "react";

export interface MapPoiCard {
  height: number;
  open: boolean;
  changeHeight: (height: number) => void;
}

export function useMapPoiCard(): MapPoiCard {
  const [height, setHeight] = useState(0);

  return { height, open: height > 0, changeHeight: setHeight };
}
