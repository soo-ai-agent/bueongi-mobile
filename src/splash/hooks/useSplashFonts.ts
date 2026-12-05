import { useEffect } from "react";
import { useFonts } from "expo-font";
import * as ExpoSplashScreen from "expo-splash-screen";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

export function useSplashFonts(): boolean {
  const [hasLoadedFonts, fontLoadError]: [boolean, Error | null] = useFonts({ Jua_400Regular, GowunDodum_400Regular });
  const isFontSettled: boolean = hasLoadedFonts || fontLoadError !== null;

  useEffect(() => {
    if (isFontSettled) {
      void ExpoSplashScreen.hideAsync();
    }
  }, [isFontSettled]);

  return hasLoadedFonts;
}
