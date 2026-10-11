import { useEffect, useState } from "react";
import { AppInfoOutcome } from "../enums/appInfo";
import { formatAppInfoLine, loadAppInfo } from "../services/appInfo";
import { hasSeenOnboarding } from "../../onboarding/api/onboardingStorage";
import { warmUpUserLocation } from "../../common/lib/locationStore";
import { initializeAds } from "../../common/lib/ads/admob";
import { loadClientId } from "../../common/lib/clientId";
import type { RootStackParamList } from "../../common/types/navigationTypes";

const SPLASH_DURATION_MS: number = 3_000;

export interface AppStartup {
  initialRoute: keyof RootStackParamList | "";
  serverUnreachable: boolean;
  infoLine: string | null;
  retry: () => void;
}

export function useAppStartup(): AppStartup {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | "">("");
  const [serverUnreachable, setServerUnreachable] = useState(false);
  const [infoLine, setInfoLine] = useState<string | null>(formatAppInfoLine(null));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    warmUpUserLocation();
    initializeAds();
    void loadClientId();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active: boolean = true;
    setServerUnreachable(false);
    const minimumWaitMs: number = attempt === 0 ? SPLASH_DURATION_MS : 0;
    Promise.all([
      hasSeenOnboarding(),
      loadAppInfo(controller.signal),
      new Promise<void>((resolve) => setTimeout(resolve, minimumWaitMs)),
    ]).then(([seen, result]) => {
      if (!active) {
        return;
      }
      if (result.outcome === AppInfoOutcome.UNREACHABLE) {
        setServerUnreachable(true);
        return;
      }
      setInfoLine(formatAppInfoLine(result.info));
      setInitialRoute(seen ? "Home" : "Onboarding");
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  const retry = (): void => {
    setAttempt((previous) => previous + 1);
  };

  return { initialRoute, serverUnreachable, infoLine, retry };
}
