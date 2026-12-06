import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { RetryButton } from "../components/RetryButton";
import { StartupNotice } from "../components/StartupNotice";
import { SplashLabel, StartupMessages, StartupStatus } from "../enums/startup";
import { useSplashFonts } from "../hooks/useSplashFonts";
import { useStartup, type Startup } from "../hooks/useStartup";
import { styles } from "./SplashScreen.styles";

function StartupIssue({ status, onRetry }: { status: StartupStatus; onRetry: () => void }): ReactElement {
  switch (status) {
    case StartupStatus.OUTSIDE_KOREA:
      return (
        <StartupNotice title={StartupMessages.OUTSIDE_KOREA_TITLE} body={StartupMessages.OUTSIDE_KOREA_BODY}>
          <RetryButton onRetry={onRetry} />
        </StartupNotice>
      );
    case StartupStatus.SERVER_FAILED:
      return (
        <StartupNotice title={StartupMessages.SERVER_FAILED_TITLE} body={StartupMessages.SERVER_FAILED_BODY}>
          <RetryButton onRetry={onRetry} />
        </StartupNotice>
      );
    case StartupStatus.WAITING:
    case StartupStatus.READY:
      return <></>;
    default: {
      const unhandled: never = status;
      return unhandled;
    }
  }
}

export function SplashScreen({ onReady }: { onReady: (shouldAskLocation: boolean) => void }): ReactElement {
  const { status, versionLine, checkStartup }: Startup = useStartup(onReady);
  const hasLoadedFonts: boolean = useSplashFonts();

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>{SplashLabel.TITLE}</Text>
      <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>{SplashLabel.DESCRIPTION}</Text>

      <StartupIssue status={status} onRetry={checkStartup} />

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
