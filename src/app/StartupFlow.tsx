import { useCallback, useState, type ReactElement } from "react";
import { Router } from "./Router";
import { OnboardingStatus } from "../onboarding/enums/onboardingStatus";
import { useOnboardingStatus, type OnboardingStatusState } from "../onboarding/hooks/useOnboardingStatus";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../splash/screens/SplashScreen";

export function StartupFlow(): ReactElement {
  const [isStartupDone, setIsStartupDone] = useState<boolean>(false);
  const [shouldAskLocation, setShouldAskLocation] = useState<boolean>(false);
  const { onboardingStatus, finishOnboarding }: OnboardingStatusState = useOnboardingStatus();

  const finishStartup: (shouldAsk: boolean) => void = useCallback((shouldAsk: boolean): void => {
    setShouldAskLocation(shouldAsk);
    setIsStartupDone(true);
  }, []);

  if (!isStartupDone || onboardingStatus === OnboardingStatus.CHECKING) {
    return <SplashScreen onReady={finishStartup} />;
  }

  if (onboardingStatus === OnboardingStatus.NOT_SEEN) {
    return <OnboardingScreen onComplete={finishOnboarding} />;
  }

  return <Router shouldAskLocation={shouldAskLocation} />;
}
