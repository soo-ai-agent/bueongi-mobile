import { useState } from "react";
import { Router } from "./Router";
import { OnboardingStatus } from "../onboarding/enums/onboardingStatus";
import { useOnboardingStatus } from "../onboarding/hooks/useOnboardingStatus";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../splash/screens/SplashScreen";
import type { StartupResult } from "../splash/types/startup";

export function StartupFlow() {
  const [startup, setStartup] = useState<StartupResult>({ isReady: false, shouldAskLocation: false });
  const { onboardingStatus, finishOnboarding } = useOnboardingStatus();

  if (!startup.isReady || onboardingStatus === OnboardingStatus.CHECKING) {
    return <SplashScreen onReady={setStartup} />;
  }

  if (onboardingStatus === OnboardingStatus.NOT_SEEN) {
    return <OnboardingScreen onComplete={finishOnboarding} />;
  }

  return <Router shouldAskLocation={startup.shouldAskLocation} />;
}
