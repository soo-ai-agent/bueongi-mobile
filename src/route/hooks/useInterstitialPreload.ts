import { useEffect } from "react";
import { preloadInterstitial } from "../lib/interstitial";

/**
 * 화면에 들어올 때 전면 광고를 미리 불러옵니다.
 */
export function useInterstitialPreload(): void {
  useEffect(() => {
    preloadInterstitial();
  }, []);
}
