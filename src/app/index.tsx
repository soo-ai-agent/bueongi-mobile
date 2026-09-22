import { SplashScreen } from "../common/components/layout/SplashScreen";
import { useAppStartup, type AppStartup } from "../common/hooks/useAppStartup";
import { markOnboardingSeen } from "../common/lib/storage";
import { HomeScreen } from "../home/screens/HomeScreen";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";

/**
 * 진입 관문 — 서버 확인 전엔 스플래시, 첫 사용이면 온보딩, 그 외 홈.
 * 온보딩은 별도 라우트가 아니라 관문의 한 상태다 — 라우트로 빼면 완료 후 index 가
 * 새로 마운트되며 스플래시(서버 확인)가 다시 돈다.
 */
export default function Index() {
  const startup: AppStartup = useAppStartup();
  if (!startup.initialRoute) {
    return (
      <SplashScreen
        infoLine={startup.infoLine}
        serverUnreachable={startup.serverUnreachable}
        onRetry={startup.retry}
      />
    );
  }
  if (startup.initialRoute === "Onboarding") {
    return (
      <OnboardingScreen
        onComplete={async () => {
          await markOnboardingSeen();
          startup.enterHome();
        }}
      />
    );
  }
  return <HomeScreen />;
}
