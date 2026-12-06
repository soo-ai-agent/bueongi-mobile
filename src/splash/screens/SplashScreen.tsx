import { useCallback, useEffect, type ReactElement } from "react";
import { Image, Text, View } from "react-native";
import { initializeAds } from "../../common/lib/ads/admob";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { RetryButton } from "../components/RetryButton";
import { StartupNotice } from "../components/StartupNotice";
import { StartupMessages, StartupState } from "../enums/startup";
import { useGpsRegion, type GpsRegionCheck } from "../hooks/useGpsRegion";
import { useLoadAppInfo, type LoadAppInfo } from "../hooks/useLoadAppInfo";
import { useSplashDelay } from "../hooks/useSplashDelay";
import { useSplashFonts } from "../hooks/useSplashFonts";
import { useUpdateNotice } from "../hooks/useUpdateNotice";
import { judgeStartupState, startupResultOf, updateRequirementOf } from "../services/startup";
import { getVersionLine } from "../services/versionLine";
import type { StartupResult } from "../types/startup";
import { styles } from "./SplashScreen.styles";

export function SplashScreen({ onReady }: { onReady: (startup: StartupResult) => void }): ReactElement {
  const { appInfo, loadAppInfo }: LoadAppInfo = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion }: GpsRegionCheck = useGpsRegion();
  const isSplashDelayDone: boolean = useSplashDelay();
  const isUpdateCleared: boolean = useUpdateNotice(updateRequirementOf(appInfo));
  const hasLoadedFonts: boolean = useSplashFonts();

  const startupState: StartupState = judgeStartupState(appInfo, gpsRegion);
  const versionLine: string = getVersionLine(appInfo);
  const { isReady, shouldAskLocation }: StartupResult =
    startupResultOf(startupState, gpsRegion, isUpdateCleared, isSplashDelayDone);

  const retry: () => void = useCallback((): void => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(retry, [retry]);

  useEffect(() => {
    if (isReady) {
      onReady({ isReady, shouldAskLocation });
    }
  }, [isReady, shouldAskLocation, onReady]);

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>부엉이</Text>
      <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>

      {startupState === StartupState.OUTSIDE_KOREA && (
        <StartupNotice
          title={StartupMessages.OUTSIDE_KOREA_TITLE}
          body={StartupMessages.OUTSIDE_KOREA_BODY}
        />
      )}
      {startupState === StartupState.SERVER_FAILED && (
        <StartupNotice
          title={StartupMessages.SERVER_FAILED_TITLE}
          body={StartupMessages.SERVER_FAILED_BODY}
        >
          <RetryButton onRetry={retry} />
        </StartupNotice>
      )}

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
