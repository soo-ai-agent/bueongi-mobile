import { useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";

/**
 * 스플래시 동안 위치와 광고를 미리 준비시킵니다.
 */
export function useStartupWarmUp(): void {
  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);
}
