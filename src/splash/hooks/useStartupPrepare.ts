import { useEffect } from "react";
import { startAds } from "../../common/lib/ads/admob";
import { loadFirstLocationIfAllowed } from "../../common/lib/locationMeasure";

/**
 * 스플래시 동안 위치와 광고를 미리 준비시킵니다.
 */
export function useStartupPrepare(): void {
  useEffect(() => {
    loadFirstLocationIfAllowed();
    startAds();
  }, []);
}
