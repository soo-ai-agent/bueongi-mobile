import { JSX, useEffect } from "react";
import * as ExpoSplashScreen from "expo-splash-screen";
import { Providers } from "./src/app/Providers";
import { Router } from "./src/app/Router";
import { SplashScreen } from "./src/splash/components/SplashScreen";
import { useLoadAppInfo } from "./src/splash/hooks/useLoadAppInfo";
import { useOnboardingStatus } from "./src/onboarding/hooks/useOnboardingStatus";
import { useSplashDelay } from "./src/splash/hooks/useSplashDelay";
import { AppInfoStatus } from "./src/splash/enums/appInfo";
import { getVersionLine } from "./src/splash/services/versionLine";
import "./src/app/lib/prepareApp";
import "./src/share/api/backgroundShareLocation";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

export default function App(): JSX.Element {
  // 화면이 단일책임 훅들을 직접 조립한다.
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const { isComplete, loadOnboardingStatus, completeOnboarding } = useOnboardingStatus();
  const isSplashDelayDone: boolean = useSplashDelay();

  useEffect(() => {
    void loadAppInfo();
    void loadOnboardingStatus();
  }, [loadAppInfo, loadOnboardingStatus]);

  // 준비 = 서버 확인 성공 + 스플래시 최소 노출(3초, 제품 결정)
  const isReady: boolean = appInfo.status === AppInfoStatus.SUCCESS && isSplashDelayDone;

  if (!isReady) {
    const retry = (): void => {
      void loadAppInfo();
      void loadOnboardingStatus();
    };
    return (
      <Providers>
        <SplashScreen
          versionLine={getVersionLine(appInfo)}
          isUnreachable={appInfo.status === AppInfoStatus.FAILED}
          onRetry={retry}
        />
      </Providers>
    );
  }

  return (
    <Providers>
      <Router isOnboarded={isComplete} onComplete={completeOnboarding} />
    </Providers>
  );
}
