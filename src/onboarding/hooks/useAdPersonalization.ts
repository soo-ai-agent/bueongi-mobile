import { useEffect } from "react";
import { checkAdPersonalization } from "../services/adTracking";

/**
 * 저장된 동의에 맞춰 광고 개인화 설정을 한 번 맞춥니다.
 */
export function useAdPersonalization(): void {
  useEffect(() => {
    void checkAdPersonalization();
  }, []);
}
