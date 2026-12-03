import { useEffect } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { useFonts } from "expo-font";
import * as ExpoSplashScreen from "expo-splash-screen";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { AppInfoStatus } from "../enums/appInfo";
import { RegionStatus, StartupMessages } from "../enums/startup";
import { useStartup } from "../hooks/useStartup";
import { getVersionLine } from "../services/versionLine";
import type { StartupResult } from "../types/startup";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { styles } from "./SplashScreen.styles";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

interface Props {
  onReady: (startup: StartupResult) => void;
}

/** 시작 준비(서버 확인, 온보딩 여부, 최소 노출)를 마칠 때까지 보이고, 끝나면 결과를 onReady 로 넘깁니다. */
export function SplashScreen({ onReady }: Props) {
  const { appInfo, region, retry } = useStartup(onReady);
  const versionLine: string = getVersionLine(appInfo);
  const blocker: { title: string; body: string } | null =
    region === RegionStatus.OUTSIDE_KOREA
      ? { title: StartupMessages.OUTSIDE_KOREA_TITLE, body: StartupMessages.OUTSIDE_KOREA_BODY }
      : appInfo.status === AppInfoStatus.FAILED
        ? { title: StartupMessages.SERVER_UNREACHABLE_TITLE, body: StartupMessages.SERVER_UNREACHABLE_BODY }
        : null;
  const [hasLoadedFonts, fontLoadError] = useFonts({ Jua_400Regular, GowunDodum_400Regular });
  const isFontSettled: boolean = hasLoadedFonts || fontLoadError !== null;

  /** 폰트가 준비되면 네이티브 스플래시를 내리고 이 화면이 이어받는다.
   *  - https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#delay-hiding-the-splash-screen
   */
  useEffect(() => {
    if (isFontSettled) {
      void ExpoSplashScreen.hideAsync();
    }
    return () => {
      void ExpoSplashScreen.hideAsync();
    };
  }, [isFontSettled]);

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>부엉이</Text>
      <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>

      {blocker !== null && (
        <View style={styles.offline}>
          <Text style={styles.offlineTitle}>{blocker.title}</Text>
          <Text style={styles.offlineBody}>{blocker.body}</Text>
          <Pressable
            onPress={retry}
            accessibilityRole="button"
            accessibilityLabel={StartupMessages.RETRY}
            style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
          >
            <Text style={styles.retryText}>{StartupMessages.RETRY}</Text>
          </Pressable>
        </View>
      )}

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
