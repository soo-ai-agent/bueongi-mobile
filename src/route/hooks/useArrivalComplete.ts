import { useEffect } from "react";
import { preloadInterstitial, showInterstitial } from "../lib/interstitial";

export function useArrivalComplete(goHome: () => void): () => void {
  useEffect(() => {
    preloadInterstitial();
  }, []);

  return (): void => {
    showInterstitial();
    goHome();
  };
}
