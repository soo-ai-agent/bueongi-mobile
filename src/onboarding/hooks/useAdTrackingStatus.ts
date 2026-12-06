import { useEffect, useState } from "react";
import { AdTrackingStatus } from "../enums/adTracking";
import { needsAdTrackingNotice } from "../services/adTracking";

export function useAdTrackingStatus(): AdTrackingStatus {
  const [adTrackingStatus, setAdTrackingStatus] = useState<AdTrackingStatus>(AdTrackingStatus.CHECKING);

  useEffect(() => {
    void needsAdTrackingNotice().then((isNeeded) => {
      setAdTrackingStatus(isNeeded ? AdTrackingStatus.NEEDED : AdTrackingStatus.DONE);
    });
  }, []);

  return adTrackingStatus;
}
