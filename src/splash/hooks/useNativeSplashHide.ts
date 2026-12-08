import { useEffect } from "react";
import * as ExpoSplashScreen from "expo-splash-screen";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

/**
 * 화면이 그려지면 네이티브 스플래시를 숨깁니다.
 */
export function useNativeSplashHide(): void {
  useEffect(() => {
    void ExpoSplashScreen.hideAsync();
  }, []);
}
