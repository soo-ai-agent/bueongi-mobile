import { markOnboardingSeen } from "../api/onboardingStorage";

export interface OnboardingEnd {
  saveAndEndOnboarding: () => Promise<void>;
}

/**
 * 온보딩을 봤다고 저장한 뒤 완료를 알립니다.
 *
 * @param onEnd 저장이 끝나면 부를 함수
 * @returns 온보딩 완료 함수
 */
export function useOnboardingEnd(onEnd: () => void): OnboardingEnd {
  const saveAndEndOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onEnd();
  };

  return { saveAndEndOnboarding };
}
