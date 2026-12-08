import { useEffect } from "react";

/**
 * 시작 준비가 끝나면 다음 화면으로 넘어가도 된다고 알립니다.
 *
 * @param isReady 시작 준비가 끝났는지
 * @param shouldAskLocation 위치 권한을 물어야 하는지
 * @param onReady 준비가 끝나면 부를 함수
 */
export function useStartupReady(
  isReady: boolean,
  shouldAskLocation: boolean,
  onReady: (shouldAskLocation: boolean) => void
): void {
  useEffect(() => {
    if (isReady) {
      onReady(shouldAskLocation);
    }
  }, [isReady, shouldAskLocation, onReady]);
}
