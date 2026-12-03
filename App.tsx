import { JSX, useState } from "react";
import { Providers } from "./src/app/Providers";
import { Router } from "./src/app/Router";
import { SplashScreen } from "./src/splash/screens/SplashScreen";
import { UpdateRequiredScreen } from "./src/splash/components/UpdateRequiredScreen";
import { useOpenStore } from "./src/splash/hooks/useOpenStore";
import { useUpdateNotice } from "./src/splash/hooks/useUpdateNotice";
import { AppUpdateRequirement } from "./src/splash/enums/appInfo";
import type { StartupResult } from "./src/splash/types/startup";
import "./src/app/lib/prepareApp";
import "./src/share/api/backgroundShareLocation";

export default function App(): JSX.Element {
  const [startup, setStartup] = useState<StartupResult | null>(null);
  const { openStore } = useOpenStore();
  useUpdateNotice(startup?.updateRequirement, openStore);

  const isPreparing = startup === null;
  const isForceUpdate = startup?.updateRequirement === AppUpdateRequirement.FORCE;
  const isReady = startup !== null && !isForceUpdate;

  return (
    <Providers>
      {isPreparing && <SplashScreen onReady={setStartup} />}
      {isForceUpdate && <UpdateRequiredScreen onOpenStore={() => void openStore()} />}
      {isReady && (
        <Router
          isOnboarded={startup.isOnboarded}
          onComplete={() => setStartup({ ...startup, isOnboarded: true })}
        />
      )}
    </Providers>
  );
}
