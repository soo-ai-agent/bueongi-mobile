import { useEffect } from "react";
import { preloadInterstitial } from "../lib/interstitial";

export function useInterstitialPreload(): void {
  useEffect(() => {
    preloadInterstitial();
  }, []);
}
