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
  // 스플래시가 시작 준비를 마치면 결과를 넘겨준다. 그전까지는 null.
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

  // 온보딩 화면이 저장(markOnboardingSeen)을 마친 뒤 부른다. 상태가 뒤집히면 화면이 자동 전환된다.
  const completeOnboarding = (): void => setStartup({ ...startup, isOnboarded: true });

  return (
    <Providers>
      <Router isOnboarded={startup.isOnboarded} onComplete={completeOnboarding} />
    </Providers>
  );
}
