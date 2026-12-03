import { JSX, useState } from "react";
import { initializeAds } from "./src/common/lib/ads/admob";
import { loadClientId } from "./src/common/lib/clientId";
import { warmUpLocation } from "./src/common/lib/userLocationManager";
import { defineBackgroundShareLocationTask } from "./src/share/api/backgroundShareLocation";
import { Providers } from "./src/app/Providers";
import { Router } from "./src/app/Router";
import { SplashScreen } from "./src/splash/screens/SplashScreen";
import { UpdateRequiredScreen } from "./src/splash/components/UpdateRequiredScreen";
import { useOpenStore } from "./src/splash/hooks/useOpenStore";
import { useUpdateNotice } from "./src/splash/hooks/useUpdateNotice";
import { AppUpdateRequirement } from "./src/splash/enums/appInfo";
import type { StartupResult } from "./src/splash/types/startup";

defineBackgroundShareLocationTask();
warmUpLocation();
initializeAds();
void loadClientId();

export default function App(): JSX.Element {
  const [startup, setStartup] = useState<StartupResult | null>(null);
  const { openStore } = useOpenStore();
  useUpdateNotice(startup?.updateRequirement, openStore);

  if (startup === null) {
    return (
      <Providers>
        <SplashScreen onReady={setStartup} />
      </Providers>
    );
  }

  if (startup.updateRequirement === AppUpdateRequirement.FORCE) {
    return (
      <Providers>
        <UpdateRequiredScreen onOpenStore={() => void openStore()} />
      </Providers>
    );
  }

  const finishLocationStep = (): void => setStartup({ ...startup, shouldAskLocation: false });
  const completeOnboarding = (): void => setStartup({ ...startup, isOnboarded: true });

  return (
    <Providers>
      <Router
        shouldAskLocation={startup.shouldAskLocation}
        isOnboarded={startup.isOnboarded}
        onLocationDone={finishLocationStep}
        onComplete={completeOnboarding}
      />
    </Providers>
  );
}
