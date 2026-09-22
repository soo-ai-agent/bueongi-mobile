import { useEffect, useState } from "react";
import { AppInfoOutcome } from "../enums/appInfo";
import { formatAppInfoLine, loadAppInfo } from "../services/appInfo";
import { hasSeenOnboarding } from "../lib/storage";
import { warmUpUserLocation } from "../lib/locationStore";
import { initializeAds } from "../lib/ads/admob";
import { loadClientId } from "../lib/clientId";

const SPLASH_DURATION_MS: number = 3_000;

export interface AppStartup {
  /** 준비 전에는 빈 문자열 — 그동안 화면은 스플래시를 띄운다. */
  initialRoute: "Home" | "Onboarding" | "";
  /** 서버에 못 닿았다 — 스플래시가 안내와 다시 시도를 띄우고 앱으로 들어가지 않는다. */
  serverUnreachable: boolean;
  /** 스플래시 하단 표기줄. 보일 조각이 하나도 없으면 없음. */
  infoLine: string | null;
  retry: () => void;
  /** 온보딩 완료 시 관문이 홈을 그리게 한다. */
  enterHome: () => void;
}

function waitFor(durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, durationMs);
  });
}

/**
 * 앱이 들어갈 준비가 됐는지 판정한다. 서버 정보를 받아야만 첫 화면으로 넘어가고,
 * 못 받으면 스플래시에 머문다 — 로그인·경로·공유가 전부 서버에 기대기 때문이다.
 */
export function useAppStartup(): AppStartup {
  const [initialRoute, setInitialRoute] = useState<"Home" | "Onboarding" | "">("");
  const [serverUnreachable, setServerUnreachable] = useState(false);
  const [infoLine, setInfoLine] = useState<string | null>(formatAppInfoLine(null));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // 스플래시가 떠 있는 동안 위치를 미리 데운다 — 홈이 뜨는 순간 지도가 사용자 위치에 있게.
    warmUpUserLocation();
    // 이걸 안 하면 배너·전면 광고가 요청조차 되지 않는다.
    initializeAds();
    // 익명 관측 id 를 먼저 확보한다 — 이후 모든 API 호출에 X-Client-Id 로 실린다.
    void loadClientId();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active: boolean = true;
    setServerUnreachable(false);
    // 로고를 보여 주는 최소 시간은 첫 시도에만 — 다시 시도는 바로 답해야 한다.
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

  const enterHome = (): void => {
    setInitialRoute("Home");
  };

  return { initialRoute, serverUnreachable, infoLine, retry, enterHome };
}
