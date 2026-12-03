import { useCallback, useState } from "react";

import { GpsRegion } from "../enums/startup";
import { checkGpsRegion } from "../services/region";

export function useGpsRegion() {
  const [gpsRegion, setGpsRegion] = useState<GpsRegion>(GpsRegion.CHECKING);

  const recheckGpsRegion = useCallback(async (): Promise<void> => {
    setGpsRegion(GpsRegion.CHECKING);
    setGpsRegion(await checkGpsRegion());
  }, []);

  return { gpsRegion, recheckGpsRegion };
}
