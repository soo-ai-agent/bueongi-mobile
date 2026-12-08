import { showInterstitial } from "../lib/interstitial";

/**
 * 도착 화면을 떠날 때 전면 광고를 보여 주고 홈으로 갑니다.
 *
 * @param goHome 홈으로 이동하는 함수
 * @returns 화면을 떠나는 함수
 */
export function useArrivalComplete(goHome: () => void): () => void {
  return (): void => {
    showInterstitial();
    goHome();
  };
}
