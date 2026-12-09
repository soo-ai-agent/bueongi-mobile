import type { ReactElement } from "react";
import { AdTrackingStatus } from "../enums/adTracking";
import { ConsentStatus } from "../enums/consent";
import { OnboardingStatus } from "../enums/onboardingStatus";
import { usePersonalAds } from "../hooks/usePersonalAds";
import { useAdTrackingStatus } from "../hooks/useAdTrackingStatus";
import { useConsentStatus } from "../hooks/useConsentStatus";
import { useOnboardingStatus, type OnboardingStatusState } from "../hooks/useOnboardingStatus";
import { EntryStack } from "./EntryStack";
import { OnboardingScreen } from "./OnboardingScreen";

interface Props {
  isStartupDone: boolean;
  shouldAskLocation: boolean;
  loadingScreen: ReactElement;
  children: ReactElement;
}

export function OnboardingGate({ isStartupDone, shouldAskLocation, loadingScreen, children }: Props): ReactElement {
  const { onboardingStatus, endOnboarding }: OnboardingStatusState = useOnboardingStatus();
  const consentStatus: ConsentStatus = useConsentStatus();
  const adTrackingStatus: AdTrackingStatus = useAdTrackingStatus();
  usePersonalAds();
  const isCheckingEntry: boolean =
    consentStatus === ConsentStatus.CHECKING || adTrackingStatus === AdTrackingStatus.CHECKING;

  if (!isStartupDone || isCheckingEntry) {
    return loadingScreen;
  }

  switch (onboardingStatus) {
    case OnboardingStatus.CHECKING:
      return loadingScreen;
    case OnboardingStatus.NOT_SEEN:
      return <OnboardingScreen onEnd={endOnboarding} />;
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
      const missed: never = onboardingStatus;
      return missed;
    }
  }
}
