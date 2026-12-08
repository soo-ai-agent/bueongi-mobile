import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { OwlSprite } from "../../common/components/OwlSprite";
import { StartupNotice } from "../components/StartupNotice";
import { SplashLabel, StartupMessages } from "../enums/startup";
import { useSplashDelay } from "../hooks/useSplashDelay";
import { useNativeSplashHide } from "../hooks/useNativeSplashHide";
import { useStartupCheck, type StartupCheck } from "../hooks/useStartupCheck";
import { useStartupReady } from "../hooks/useStartupReady";
import { useStartupWarmUp } from "../hooks/useStartupWarmUp";
import { useUpdateNotice } from "../hooks/useUpdateNotice";
import { getAppInfoValues } from "../services/appInfo";
import { getStartupResult, needsLocationPermission } from "../services/startup";
import type { AppInfoValues } from "../types/appInfo";
import type { StartupResult } from "../types/startup";
import { styles } from "./SplashScreen.styles";

export function SplashScreen({ onReady }: { onReady: (shouldAskLocation: boolean) => void }): ReactElement {
  const { appInfo, gpsRegion, checkStartup }: StartupCheck = useStartupCheck();
  const isSplashDelayDone: boolean = useSplashDelay();
  const appInfoValues: AppInfoValues = getAppInfoValues(appInfo);
  const isUpdateCleared: boolean = useUpdateNotice(appInfoValues.updateRequirement);
  const startup: StartupResult = getStartupResult(appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone);

  useNativeSplashHide();
  useStartupWarmUp();

  const shouldAskLocation: boolean = needsLocationPermission(gpsRegion);
  useStartupReady(startup.isReady, shouldAskLocation, onReady);

  return (
    <View style={styles.container}>
      <View style={styles.owlCircle}>
        <OwlSprite style={styles.owl} active />
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.title}>{SplashLabel.TITLE}</Text>
        <Text style={styles.description}>{SplashLabel.DESCRIPTION}</Text>
      </View>

      {startup.isOutsideKorea ? (
        <StartupNotice title={StartupMessages.OUTSIDE_KOREA_TITLE} body={StartupMessages.OUTSIDE_KOREA_BODY}>
          <Button {...BASIC_BUTTON} label={StartupMessages.RETRY} onPress={checkStartup} />
        </StartupNotice>
      ) : <></>}

      {startup.isServerFailed ? (
        <StartupNotice title={StartupMessages.SERVER_FAILED_TITLE} body={StartupMessages.SERVER_FAILED_BODY}>
          <Button {...BASIC_BUTTON} label={StartupMessages.RETRY} onPress={checkStartup} />
        </StartupNotice>
      ) : <></>}
    </View>
  );
}
