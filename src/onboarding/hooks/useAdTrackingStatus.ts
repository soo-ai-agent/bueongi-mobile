import { useEffect, useState } from "react";
import { AdTrackingStatus } from "../enums/adTracking";
import { needsAdTrackingNotice } from "../services/adTracking";

function getAdTrackingStatus(isNeeded: boolean): AdTrackingStatus {
  if (isNeeded) {
    return AdTrackingStatus.NEEDED;
  }
  return AdTrackingStatus.DONE;
}

/**
 * 광고 추적 안내가 필요한지 확인합니다.
 *
 * @returns 확인 중, 필요, 완료 중 하나
 */
export function useAdTrackingStatus(): AdTrackingStatus {
  const [adTrackingStatus, setAdTrackingStatus] = useState<AdTrackingStatus>(AdTrackingStatus.CHECKING);

  useEffect(() => {
    void needsAdTrackingNotice().then((isNeeded: boolean) => {
      const status: AdTrackingStatus = getAdTrackingStatus(isNeeded);
      setAdTrackingStatus(status);
    });
  }, []);

  return adTrackingStatus;
}
