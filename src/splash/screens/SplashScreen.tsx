import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { RetryButton } from "../components/RetryButton";
import { StartupNotice } from "../components/StartupNotice";
import { StartupMessages, StartupState } from "../enums/startup";
import { useSplashFonts } from "../hooks/useSplashFonts";
import { useStartup, type Startup } from "../hooks/useStartup";
import type { StartupResult } from "../types/startup";
import { styles } from "./SplashScreen.styles";

export function SplashScreen({ onReady }: { onReady: (startup: StartupResult) => void }): ReactElement {
  const { startupState, versionLine, retry }: Startup = useStartup(onReady);
  const hasLoadedFonts: boolean = useSplashFonts();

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
