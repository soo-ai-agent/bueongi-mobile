import { JSX, useState } from "react";
import { Router } from "./Router";
import { OnboardingStatus } from "../onboarding/enums/onboardingStatus";
import { useOnboardingStatus } from "../onboarding/hooks/useOnboardingStatus";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../splash/screens/SplashScreen";
import type { StartupResult } from "../splash/types/startup";

export function StartupFlow(): JSX.Element {
  const [startup, setStartup] = useState<StartupResult | null>(null);
  const { onboardingStatus, markOnboardingSeen } = useOnboardingStatus();

  if (startup === null || onboardingStatus === OnboardingStatus.CHECKING) {
    return <SplashScreen onReady={setStartup} />;
  }

  if (onboardingStatus === OnboardingStatus.NOT_SEEN) {
    return <OnboardingScreen onComplete={markOnboardingSeen} />;
  }

  return <Router shouldAskLocation={startup.shouldAskLocation} />;
}
