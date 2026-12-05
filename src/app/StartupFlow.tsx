import { useState, type ReactElement } from "react";
import { Router } from "./Router";
import { OnboardingStatus } from "../onboarding/enums/onboardingStatus";
import { useOnboardingStatus, type OnboardingStatusState } from "../onboarding/hooks/useOnboardingStatus";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../splash/screens/SplashScreen";
import type { StartupResult } from "../splash/types/startup";

export function StartupFlow(): ReactElement {
  const [startup, setStartup] = useState<StartupResult>({ isReady: false, shouldAskLocation: false });
  const { onboardingStatus, finishOnboarding }: OnboardingStatusState = useOnboardingStatus();

  if (!startup.isReady || onboardingStatus === OnboardingStatus.CHECKING) {
    return <SplashScreen onReady={setStartup} />;
  }

  if (onboardingStatus === OnboardingStatus.NOT_SEEN) {
    return <OnboardingScreen onComplete={finishOnboarding} />;
  }

  return <Router shouldAskLocation={startup.shouldAskLocation} />;
}
