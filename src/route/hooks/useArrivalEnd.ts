import { showFullAd } from "../lib/fullAd";

/**
 * 도착 화면을 떠날 때 전면 광고를 보여 주고 홈으로 갑니다.
 *
 * @param goHome 홈으로 이동하는 함수
 * @returns 화면을 떠나는 함수
 */
export function useArrivalEnd(goHome: () => void): () => void {
  return (): void => {
    showFullAd();
    goHome();
  };
}
