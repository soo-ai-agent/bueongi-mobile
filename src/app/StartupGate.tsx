import { JSX, useState } from "react";
import { Router } from "./Router";
import { SplashScreen } from "../splash/screens/SplashScreen";
import { UpdateRequiredScreen } from "../splash/components/UpdateRequiredScreen";
import { useOpenStore } from "../splash/hooks/useOpenStore";
import { useUpdateNotice } from "../splash/hooks/useUpdateNotice";
import { AppUpdateRequirement } from "../splash/enums/appInfo";
import type { StartupResult } from "../splash/types/startup";

export function StartupGate(): JSX.Element {
  const [startup, setStartup] = useState<StartupResult | null>(null);
  const { openStore } = useOpenStore();
  useUpdateNotice(startup?.updateRequirement, openStore);

  if (startup === null) {
    return <SplashScreen onReady={setStartup} />;
  }

  if (startup.updateRequirement === AppUpdateRequirement.FORCE) {
    return <UpdateRequiredScreen onOpenStore={() => void openStore()} />;
  }

  const finishLocationStep = (): void => setStartup({ ...startup, shouldAskLocation: false });
  const completeOnboarding = (): void => setStartup({ ...startup, isOnboarded: true });

  return (
    <Router
      shouldAskLocation={startup.shouldAskLocation}
      isOnboarded={startup.isOnboarded}
      onLocationDone={finishLocationStep}
      onComplete={completeOnboarding}
    />
  );
}
