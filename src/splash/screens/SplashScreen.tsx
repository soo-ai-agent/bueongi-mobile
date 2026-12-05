import { useEffect } from "react";
import { Image, Text, View } from "react-native";
import { useFonts } from "expo-font";
import * as ExpoSplashScreen from "expo-splash-screen";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { RetryButton } from "../components/RetryButton";
import { StartupNotice } from "../components/StartupNotice";
import { StartupMessages, StartupState } from "../enums/startup";
import { useStartup } from "../hooks/useStartup";
import type { StartupResult } from "../types/startup";
import { styles } from "./SplashScreen.styles";
import { UpdateRequiredScreen } from "./UpdateRequiredScreen";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

export function SplashScreen({ onReady }: { onReady: (startup: StartupResult) => void }) {
  const { startupState, versionLine, retry } = useStartup(onReady);

  const [hasLoadedFonts, fontLoadError] = useFonts({ Jua_400Regular, GowunDodum_400Regular });
  const isFontSettled = hasLoadedFonts || fontLoadError !== null;

  useEffect(() => {
    if (isFontSettled) {
      void ExpoSplashScreen.hideAsync();
    }
    return () => {
      void ExpoSplashScreen.hideAsync();
    };
  }, [isFontSettled]);

  if (startupState === StartupState.UPDATE_REQUIRED) {
    return <UpdateRequiredScreen />;
  }

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>부엉이</Text>
      <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>

      {startupState === StartupState.CONNECTING_SERVER && (
        <Text style={styles.waiting}>{StartupMessages.CONNECTING_SERVER}</Text>
      )}
      {startupState === StartupState.CHECKING_LOCATION && (
        <Text style={styles.waiting}>{StartupMessages.CHECKING_LOCATION}</Text>
      )}
      {startupState === StartupState.PASSED && <Text style={styles.waiting}>{StartupMessages.STARTING_SOON}</Text>}
      {startupState === StartupState.ABROAD && (
        <StartupNotice title={StartupMessages.ABROAD_TITLE} body={StartupMessages.ABROAD_BODY} />
      )}
      {startupState === StartupState.SERVER_UNREACHABLE && (
        <StartupNotice
          title={StartupMessages.SERVER_UNREACHABLE_TITLE}
          body={StartupMessages.SERVER_UNREACHABLE_BODY}
        >
          <RetryButton onRetry={retry} />
        </StartupNotice>
      )}

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
