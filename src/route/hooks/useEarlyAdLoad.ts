import { useEffect } from "react";
import { loadFullAd } from "../lib/fullAd";

/**
 * 화면에 들어올 때 전면 광고를 미리 불러옵니다.
 */
export function useEarlyAdLoad(): void {
  useEffect(() => {
    loadFullAd();
  }, []);
}
