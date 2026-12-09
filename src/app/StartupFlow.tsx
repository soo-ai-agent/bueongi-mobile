import { useCallback, useState, type ReactElement } from "react";
import { Router } from "./Router";
import { OnboardingGate } from "../onboarding/screens/OnboardingGate";
import { SplashScreen } from "../splash/screens/SplashScreen";

export function StartupFlow(): ReactElement {
  const [isStartupDone, setIsStartupDone] = useState<boolean>(false);
  const [shouldAskLocation, setShouldAskLocation] = useState<boolean>(false);

  const finishStartup: (shouldAsk: boolean) => void = useCallback((shouldAsk: boolean): void => {
    setShouldAskLocation(shouldAsk);
    setIsStartupDone(true);
  }, []);

  return (
    <OnboardingGate
      isStartupDone={isStartupDone}
      shouldAskLocation={shouldAskLocation}
      loadingScreen={<SplashScreen onReady={finishStartup} />}
    >
      <Router />
    </OnboardingGate>
  );
}
