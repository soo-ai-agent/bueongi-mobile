import { useCallback, useState } from "react";

import { GpsRegion } from "../enums/startup";
import { checkGpsRegion } from "../services/region";

export interface GpsRegionCheck {
  gpsRegion: GpsRegion;
  recheckGpsRegion: () => Promise<void>;
}

export function useGpsRegion(): GpsRegionCheck {
  const [gpsRegion, setGpsRegion] = useState<GpsRegion>(GpsRegion.CHECKING);

  const recheckGpsRegion: () => Promise<void> = useCallback(async (): Promise<void> => {
    setGpsRegion(GpsRegion.CHECKING);
    setGpsRegion(await checkGpsRegion());
  }, []);

  return { gpsRegion, recheckGpsRegion };
}
