import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { FlyingOwl } from "../../common/components/FlyingOwl";
import { StartupNotice } from "../components/StartupNotice";
import { SplashLabel, StartupMessages } from "../enums/startup";
import { useSplashDelay } from "../hooks/useSplashDelay";
import { useNativeSplashHide } from "../hooks/useNativeSplashHide";
import { useStartupCheck, type StartupCheck } from "../hooks/useStartupCheck";
import { useStartupReady } from "../hooks/useStartupReady";
import { useStartupPrepare } from "../hooks/useStartupPrepare";
import { useUpdateNotice } from "../hooks/useUpdateNotice";
import { getAppInformationValues } from "../services/appInformation";
import { getStartupResult, needsLocationPermission } from "../services/startup";
import type { AppInformationValues } from "../types/appInformation";
import type { StartupResult } from "../types/startup";
import { styles } from "./SplashScreen.styles";

export function SplashScreen({ onReady }: { onReady: (shouldAskLocation: boolean) => void }): ReactElement {
  const { appInformation, gpsRegion, checkStartup }: StartupCheck = useStartupCheck();
  const isSplashDelayDone: boolean = useSplashDelay();
  const appInformationValues: AppInformationValues = getAppInformationValues(appInformation);
  const isUpdateCleared: boolean = useUpdateNotice(appInformationValues.updateNeed);
  const startup: StartupResult = getStartupResult(appInformation, gpsRegion, isUpdateCleared, isSplashDelayDone);

  useNativeSplashHide();
  useStartupPrepare();

  const shouldAskLocation: boolean = needsLocationPermission(gpsRegion);
  useStartupReady(startup.isReady, shouldAskLocation, onReady);

  return (
    <View style={styles.container}>
      <View style={styles.owlCircle}>
        <FlyingOwl style={styles.owl} active />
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
