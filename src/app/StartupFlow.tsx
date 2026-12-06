import { useCallback, useState, type ReactElement } from "react";
import { Router } from "./Router";
import { AdTrackingStatus } from "../onboarding/enums/adTracking";
import { ConsentStatus } from "../onboarding/enums/consent";
import { OnboardingStatus } from "../onboarding/enums/onboardingStatus";
import { useAdPersonalization } from "../onboarding/hooks/useAdPersonalization";
import { useAdTrackingStatus } from "../onboarding/hooks/useAdTrackingStatus";
import { useConsentStatus } from "../onboarding/hooks/useConsentStatus";
import { useOnboardingStatus, type OnboardingStatusState } from "../onboarding/hooks/useOnboardingStatus";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
import { SplashScreen } from "../splash/screens/SplashScreen";

export function StartupFlow(): ReactElement {
  const [isStartupDone, setIsStartupDone] = useState<boolean>(false);
  const [shouldAskLocation, setShouldAskLocation] = useState<boolean>(false);
  const { onboardingStatus, finishOnboarding }: OnboardingStatusState = useOnboardingStatus();
  const consentStatus: ConsentStatus = useConsentStatus();
  const adTrackingStatus: AdTrackingStatus = useAdTrackingStatus();
  useAdPersonalization();
  const isCheckingEntry: boolean =
    consentStatus === ConsentStatus.CHECKING || adTrackingStatus === AdTrackingStatus.CHECKING;

  const finishStartup: (shouldAsk: boolean) => void = useCallback((shouldAsk: boolean): void => {
    setShouldAskLocation(shouldAsk);
    setIsStartupDone(true);
  }, []);

  if (!isStartupDone || isCheckingEntry) {
    return <SplashScreen onReady={finishStartup} />;
  }

  switch (onboardingStatus) {
    case OnboardingStatus.CHECKING:
      return <SplashScreen onReady={finishStartup} />;
    case OnboardingStatus.NOT_SEEN:
      return <OnboardingScreen onComplete={finishOnboarding} />;
    case OnboardingStatus.SEEN:
      return (
        <Router
          shouldAskLocation={shouldAskLocation}
          needsConsent={consentStatus === ConsentStatus.REQUIRED}
          needsAdTracking={adTrackingStatus === AdTrackingStatus.NEEDED}
        />
      );
    default: {
      const unhandled: never = onboardingStatus;
      return unhandled;
    }
  }
}
