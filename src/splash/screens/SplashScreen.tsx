import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { RetryButton } from "../components/RetryButton";
import { StartupNotice } from "../components/StartupNotice";
import { SplashLabel, StartupMessages } from "../enums/startup";
import { useSplashFonts } from "../hooks/useSplashFonts";
import { useStartup, type Startup } from "../hooks/useStartup";
import { styles } from "./SplashScreen.styles";

export function SplashScreen({ onReady }: { onReady: (shouldAskLocation: boolean) => void }): ReactElement {
  const { isOutsideKorea, isServerFailed, versionLine, checkStartup }: Startup = useStartup(onReady);
  const hasLoadedFonts: boolean = useSplashFonts();

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, hasLoadedFonts && styles.titleFont]}>{SplashLabel.TITLE}</Text>
      <Text style={[styles.description, hasLoadedFonts && styles.descriptionFont]}>{SplashLabel.DESCRIPTION}</Text>

      {isOutsideKorea && (
        <StartupNotice title={StartupMessages.OUTSIDE_KOREA_TITLE} body={StartupMessages.OUTSIDE_KOREA_BODY}>
          <RetryButton onRetry={checkStartup} />
        </StartupNotice>
      )}

      {isServerFailed && (
        <StartupNotice title={StartupMessages.SERVER_FAILED_TITLE} body={StartupMessages.SERVER_FAILED_BODY}>
          <RetryButton onRetry={checkStartup} />
        </StartupNotice>
      )}

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
