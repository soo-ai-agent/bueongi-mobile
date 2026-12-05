import { useCallback, useEffect } from "react";
import { Image, Text, View } from "react-native";
import { useFonts } from "expo-font";
import * as ExpoSplashScreen from "expo-splash-screen";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { initializeAds } from "../../common/lib/ads/admob";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { useStyles } from "../../common/lib/theme";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { OnboardingStatus } from "../../onboarding/enums/onboardingStatus";
import { useOnboardingStatus } from "../../onboarding/hooks/useOnboardingStatus";
import { RetryNotice } from "../components/RetryNotice";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion, StartupMessages } from "../enums/startup";
import { useGpsRegion } from "../hooks/useGpsRegion";
import { useLoadAppInfo } from "../hooks/useLoadAppInfo";
import { useSplashDelay } from "../hooks/useSplashDelay";
import { useUpdateNotice } from "../hooks/useUpdateNotice";
import { isAbroad } from "../services/region";
import { getVersionLine } from "../services/versionLine";
import type { StartupResult } from "../types/startup";
import { createStyles } from "./SplashScreen.styles";
import { UpdateRequiredScreen } from "./UpdateRequiredScreen";

/**
 * 공식문서: 리소스를 가져오는 동안 스플래시 화면을 표시 상태로 유지하세요
 * https://docs.expo.dev/versions/v54.0.0/sdk/splash-screen/#splashscreenpreventautohideasync
 */
void ExpoSplashScreen.preventAutoHideAsync();

export function SplashScreen({ onReady }: { onReady: (startup: StartupResult) => void }) {
  const styles = useStyles(createStyles);
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion } = useGpsRegion();
  const onboardingStatus = useOnboardingStatus();
  const isSplashDelayDone = useSplashDelay();

  const isAppInfoLoaded = appInfo.status === AppInfoStatus.SUCCESS;
  const ipCountryCode = isAppInfoLoaded ? appInfo.ipCountryCode : "";
  const updateRequirement = isAppInfoLoaded ? appInfo.updateRequirement : AppUpdateRequirement.NONE;

  const isUserAbroad = isAbroad(gpsRegion, ipCountryCode);
  const isUpdateRequired = updateRequirement === AppUpdateRequirement.FORCE;
  const isUpdateNoticeAnswered = useUpdateNotice(updateRequirement);

  const retry = useCallback(() => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(retry, [retry]);

  useEffect(() => {
    if (appInfo.status !== AppInfoStatus.SUCCESS) return;
    if (isUpdateRequired) return;
    if (!isUpdateNoticeAnswered) return;
    if (gpsRegion === GpsRegion.CHECKING) return;
    if (isUserAbroad) return;
    if (onboardingStatus === OnboardingStatus.CHECKING) return;
    if (!isSplashDelayDone) return;

    onReady({
      isOnboarded: onboardingStatus === OnboardingStatus.SEEN,
      shouldAskLocation: gpsRegion === GpsRegion.NO_PERMISSION,
    });
  }, [
    appInfo.status, isUpdateRequired, isUpdateNoticeAnswered, gpsRegion, isUserAbroad, onboardingStatus,
    isSplashDelayDone, onReady,
  ]);

  const isServerUnreachable = appInfo.status === AppInfoStatus.FAILED;
  const versionLine = getVersionLine(appInfo);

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
