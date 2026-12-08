import { useState } from "react";
import type { MapCenterPick } from "../../map/types/map";
import type { HomeSetupPick } from "../types/place";

export interface HomeSetupPickState {
  pick: HomeSetupPick;
  pickCenter: (center: MapCenterPick) => void;
}

const NOT_PICKED: HomeSetupPick = { isPicked: false };

/**
 * 집 등록 지도에서 고른 위치를 갖고 있습니다.
 *
 * @returns 고른 위치와 위치를 고르는 함수
 */
export function useHomeSetupPick(): HomeSetupPickState {
  const [pick, setPick] = useState<HomeSetupPick>(NOT_PICKED);
  const pickCenter = (center: MapCenterPick): void => setPick({ isPicked: true, center });
  return { pick, pickCenter };
}
