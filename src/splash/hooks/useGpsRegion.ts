import { useCallback, useRef, useState, type RefObject } from "react";

import { GpsRegion } from "../enums/startup";
import { checkGpsRegion } from "../services/region";

export interface GpsRegionCheck {
  gpsRegion: GpsRegion;
  recheckGpsRegion: () => Promise<void>;
}

export function useGpsRegion(): GpsRegionCheck {
  const [gpsRegion, setGpsRegion] = useState<GpsRegion>(GpsRegion.CHECKING);
  const requestNumberRef: RefObject<number> = useRef<number>(0);

  const recheckGpsRegion: () => Promise<void> = useCallback(async (): Promise<void> => {
    requestNumberRef.current += 1;
    const requestNumber: number = requestNumberRef.current;
    setGpsRegion(GpsRegion.CHECKING);
    const region: GpsRegion = await checkGpsRegion();
    if (requestNumber === requestNumberRef.current) {
      setGpsRegion(region);
    }
  }, []);

  return { gpsRegion, recheckGpsRegion };
}
