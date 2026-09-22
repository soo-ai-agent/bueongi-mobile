import { useEffect, useState } from "react";
import { AppInfoOutcome } from "../enums/appInfo";
import { formatAppInfoLine, loadAppInfo } from "../services/appInfo";
import { hasSeenOnboarding } from "../lib/storage";
import { warmUpUserLocation } from "../lib/locationStore";
import { initializeAds } from "../lib/ads/admob";
import { loadClientId } from "../lib/clientId";
import type { RootStackParamList } from "../types/navigationTypes";

const SPLASH_DURATION_MS: number = 3_000;

export interface AppStartup {
  /** 준비 전에는 빈 문자열 — 그동안 화면은 스플래시를 띄운다. */
  initialRoute: keyof RootStackParamList | "";
  serverUnreachable: boolean;
  /** 스플래시 하단 표기줄. 보일 조각이 하나도 없으면 없음. */
  infoLine: string | null;
  retry: () => void;
}

function waitFor(durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, durationMs);
  });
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
      waitFor(minimumWaitMs),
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
