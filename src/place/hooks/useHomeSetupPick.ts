import { useState } from "react";
import type { MapCenterPick } from "../../map/types/map";
import type { HomeSetupPick } from "../types/place";

export interface HomeSetupPickState {
  pick: HomeSetupPick;
  pickCenter: (center: MapCenterPick) => void;
}

const NOT_PICKED: HomeSetupPick = { isPicked: false };

export function useHomeSetupPick(): HomeSetupPickState {
  const [pick, setPick] = useState<HomeSetupPick>(NOT_PICKED);
  const pickCenter = (center: MapCenterPick): void => setPick({ isPicked: true, center });
  return { pick, pickCenter };
}
