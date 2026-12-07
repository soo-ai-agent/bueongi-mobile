import type { ReactElement } from "react";
import { AdTrackingStatus } from "../enums/adTracking";
import { ConsentStatus } from "../enums/consent";
import { OnboardingStatus } from "../enums/onboardingStatus";
import { useAdPersonalization } from "../hooks/useAdPersonalization";
import { useAdTrackingStatus } from "../hooks/useAdTrackingStatus";
import { useConsentStatus } from "../hooks/useConsentStatus";
import { useOnboardingStatus, type OnboardingStatusState } from "../hooks/useOnboardingStatus";
import { EntryStack } from "./EntryStack";
import { OnboardingScreen } from "./OnboardingScreen";

interface Props {
  isStartupDone: boolean;
  shouldAskLocation: boolean;
  fallback: ReactElement;
  children: ReactElement;
}

export function OnboardingGate({ isStartupDone, shouldAskLocation, fallback, children }: Props): ReactElement {
  const { onboardingStatus, finishOnboarding }: OnboardingStatusState = useOnboardingStatus();
  const consentStatus: ConsentStatus = useConsentStatus();
  const adTrackingStatus: AdTrackingStatus = useAdTrackingStatus();
  useAdPersonalization();
  const isCheckingEntry: boolean =
    consentStatus === ConsentStatus.CHECKING || adTrackingStatus === AdTrackingStatus.CHECKING;

  if (!isStartupDone || isCheckingEntry) {
    return fallback;
  }

  switch (onboardingStatus) {
    case OnboardingStatus.CHECKING:
      return fallback;
    case OnboardingStatus.NOT_SEEN:
      return <OnboardingScreen onComplete={finishOnboarding} />;
    case OnboardingStatus.SEEN:
      return (
        <EntryStack
          shouldAskLocation={shouldAskLocation}
          needsConsent={consentStatus === ConsentStatus.REQUIRED}
          needsAdTracking={adTrackingStatus === AdTrackingStatus.NEEDED}
        >
          {children}
        </EntryStack>
      );
    default: {
      const unhandled: never = onboardingStatus;
      return unhandled;
    }
  }
}
