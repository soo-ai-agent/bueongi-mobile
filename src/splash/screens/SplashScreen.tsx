import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Button } from "../../common/components/Button";
import { OwlSprite } from "../../common/components/OwlSprite";
import { StartupNotice } from "../components/StartupNotice";
import { SplashLabel, StartupMessages } from "../enums/startup";
import { useSplashDelay } from "../hooks/useSplashDelay";
import { useSplashFonts } from "../hooks/useSplashFonts";
import { useStartupCheck, type StartupCheck } from "../hooks/useStartupCheck";
import { useStartupReady } from "../hooks/useStartupReady";
import { useStartupWarmUp } from "../hooks/useStartupWarmUp";
import { useUpdateNotice } from "../hooks/useUpdateNotice";
import { appInfoValuesOf } from "../services/appInfo";
import { judgeStartup, needsLocationPermission } from "../services/startup";
import { getVersionLine } from "../services/versionLine";
import type { StartupJudgment } from "../types/startup";
import { styles } from "./SplashScreen.styles";

export function SplashScreen({ onReady }: { onReady: (shouldAskLocation: boolean) => void }): ReactElement {
  const { appInfo, gpsRegion, checkStartup }: StartupCheck = useStartupCheck();
  const isSplashDelayDone: boolean = useSplashDelay();
  const isUpdateCleared: boolean = useUpdateNotice(appInfoValuesOf(appInfo).updateRequirement);
  const hasLoadedFonts: boolean = useSplashFonts();
  const { isOutsideKorea, isServerFailed, isReady }: StartupJudgment =
    judgeStartup(appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone);
  const versionLine: string = getVersionLine(appInfo);
  useStartupWarmUp();
  useStartupReady(isReady, needsLocationPermission(gpsRegion), onReady);

  return (
    <View style={styles.container}>
      <View style={styles.owlCircle}>
        <OwlSprite style={styles.owl} active />
      </View>
      <View style={styles.textBlock}>
        <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>{SplashLabel.TITLE}</Text>
        <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>{SplashLabel.DESCRIPTION}</Text>
      </View>

      {isOutsideKorea ? (
        <StartupNotice title={StartupMessages.OUTSIDE_KOREA_TITLE} body={StartupMessages.OUTSIDE_KOREA_BODY}>
          <Button label={StartupMessages.RETRY} onPress={checkStartup} />
        </StartupNotice>
      ) : null}

      {isServerFailed ? (
        <StartupNotice title={StartupMessages.SERVER_FAILED_TITLE} body={StartupMessages.SERVER_FAILED_BODY}>
          <Button label={StartupMessages.RETRY} onPress={checkStartup} />
        </StartupNotice>
      ) : null}

      {versionLine !== "" ? <Text style={styles.version}>{versionLine}</Text> : null}
    </View>
  );
}
