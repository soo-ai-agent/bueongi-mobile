import { showInterstitial } from "../lib/interstitial";

export function useArrivalComplete(goHome: () => void): () => void {
  return (): void => {
    showInterstitial();
    goHome();
  };
}
