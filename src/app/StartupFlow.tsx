import { JSX, useState } from "react";
import { Router } from "./Router";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../splash/screens/SplashScreen";
import type { StartupResult } from "../splash/types/startup";

export function StartupFlow(): JSX.Element {
  const [startup, setStartup] = useState<StartupResult | null>(null);

  if (startup === null) {
    return <SplashScreen onReady={setStartup} />;
  }

  if (!startup.isOnboarded) {
    return <OnboardingScreen onComplete={() => setStartup({ ...startup, isOnboarded: true })} />;
  }

  return <Router shouldAskLocation={startup.shouldAskLocation} />;
}
