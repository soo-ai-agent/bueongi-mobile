import { useCallback, useState } from "react";

import { RegionStatus } from "../enums/startup";
import { checkRegion } from "../services/region";

/** 현재 위치의 국가 판정 하나만 책임집니다. 확인은 useStartup 이 부릅니다. */
export function useRegionCheck() {
  const [region, setRegion] = useState<RegionStatus>(RegionStatus.CHECKING);

  const recheckRegion = useCallback(async (): Promise<void> => {
    setRegion(RegionStatus.CHECKING);
    setRegion(await checkRegion());
  }, []);

  return { region, recheckRegion };
}
