import { useEffect, useState } from "react";
import { BackHandler, Platform, type NativeEventSubscription } from "react-native";
import { getOnboardingStep, type OnboardingStep } from "../services/onboardingStep";

export interface OnboardingSteps extends OnboardingStep {
  step: number;
  goNext: () => void;
}

/**
 * 온보딩의 현재 단계를 갖고, 안드로이드 뒤로가기로 이전 단계로 돌아갑니다.
 *
 * @returns 현재 단계 정보와 다음 단계 함수
 */
export function useOnboardingSteps(): OnboardingSteps {
  const [step, setStep] = useState<number>(0);
  const current: OnboardingStep = getOnboardingStep(step);
  const canGoBack: boolean = current.canGoBack;

  const goNext = (): void => {
    setStep(step + 1);
  };

  useEffect(() => {
    if (Platform.OS !== "android" || !canGoBack) {
      return;
    }

    /**
     * 공식문서: true 를 돌려주면 뒤로가기를 막고, 구독하지 않으면 기본 동작(앱 종료)에 맡깁니다
     * https://reactnative.dev/docs/backhandler
     */
    const subscription: NativeEventSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setStep((previous: number) => previous - 1);
      return true;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  return { step, ...current, goNext };
}
