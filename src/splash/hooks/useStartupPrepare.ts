import { useEffect } from "react";
import { startAds } from "../../common/lib/ads/admob";
import { loadFirstLocationIfAllowed } from "../../common/lib/locationMeasure";
import { removeOldRecents } from "../api/oldRecentsStorage";

/**
 * 스플래시 동안 위치와 광고를 미리 준비시키고, 없앤 기능이 남긴 기록을 지웁니다.
 */
export function useStartupPrepare(): void {
  useEffect(() => {
    loadFirstLocationIfAllowed();
    startAds();
    void removeOldRecents();
  }, []);
}
