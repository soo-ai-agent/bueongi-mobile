import { useEffect } from "react";
import { Image, Text, View } from "react-native";
import { useFonts } from "expo-font";
import * as ExpoSplashScreen from "expo-splash-screen";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { RetryNotice } from "../components/RetryNotice";
import { AppInfoStatus } from "../enums/appInfo";
import { StartupMessages } from "../enums/startup";
import { useStartup } from "../hooks/useStartup";
import { getVersionLine } from "../services/versionLine";
import type { StartupResult } from "../types/startup";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { createStyles } from "./SplashScreen.styles";
import { UpdateRequiredScreen } from "./UpdateRequiredScreen";
import { useStyles } from "../../common/lib/theme";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

interface Props {
  onReady: (startup: StartupResult) => void;
}

export function SplashScreen({ onReady }: Props) {
  const styles = useStyles(createStyles);
  const { appInfo, isUserAbroad, isUpdateRequired, retry } = useStartup(onReady);
  const isServerUnreachable: boolean = appInfo.status === AppInfoStatus.FAILED;
  const versionLine: string = getVersionLine(appInfo);

  const [hasLoadedFonts, fontLoadError] = useFonts({ Jua_400Regular, GowunDodum_400Regular });
  const isFontSettled: boolean = hasLoadedFonts || fontLoadError !== null;

  useEffect(() => {
    if (isFontSettled) {
      void ExpoSplashScreen.hideAsync();
    }
    return () => {
      void ExpoSplashScreen.hideAsync();
    };
  }, [isFontSettled]);

  if (isUpdateRequired) {
    return <UpdateRequiredScreen />;
  }

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>부엉이</Text>
      <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>

      {isUserAbroad && (
        <RetryNotice title={StartupMessages.ABROAD_TITLE} body={StartupMessages.ABROAD_BODY} onRetry={retry} />
      )}
      {!isUserAbroad && isServerUnreachable && (
        <RetryNotice
          title={StartupMessages.SERVER_UNREACHABLE_TITLE}
          body={StartupMessages.SERVER_UNREACHABLE_BODY}
          onRetry={retry}
        />
      )}

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
