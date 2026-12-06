import { useEffect, useState } from "react";
import { BackHandler, Platform, type NativeEventSubscription } from "react-native";
import { onboardingStepOf, type OnboardingStep } from "../services/onboardingStep";

export interface OnboardingSteps extends OnboardingStep {
  step: number;
  goNextIntro: () => void;
  goBack: () => void;
}

export function useOnboardingSteps(): OnboardingSteps {
  const [step, setStep] = useState<number>(0);
  const current: OnboardingStep = onboardingStepOf(step);
  const canGoBack: boolean = current.canGoBack;

  const goNextIntro = (): void => {
    setStep(step + 1);
  };

  const goBack = (): void => {
    if (canGoBack) {
      setStep(step - 1);
    }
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
      setStep((previous) => previous - 1);
      return true;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  return { step, ...current, goNextIntro, goBack };
}
