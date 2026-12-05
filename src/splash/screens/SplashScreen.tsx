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

interface StartupStatusProps {
  startupState: StartupState;
  onRetry: () => void;
}

function StartupStatus({ startupState, onRetry }: StartupStatusProps): ReactElement | null {
  switch (startupState) {
    case StartupState.CONNECTING_SERVER:
      return <Text style={styles.waiting}>{StartupMessages.CONNECTING_SERVER}</Text>;
    case StartupState.CHECKING_LOCATION:
      return <Text style={styles.waiting}>{StartupMessages.CHECKING_LOCATION}</Text>;
    case StartupState.PASSED:
      return <Text style={styles.waiting}>{StartupMessages.STARTING_SOON}</Text>;
    case StartupState.ABROAD:
      return <StartupNotice title={StartupMessages.ABROAD_TITLE} body={StartupMessages.ABROAD_BODY} />;
    case StartupState.SERVER_UNREACHABLE:
      return (
        <StartupNotice
          title={StartupMessages.SERVER_UNREACHABLE_TITLE}
          body={StartupMessages.SERVER_UNREACHABLE_BODY}
        >
          <RetryButton onRetry={onRetry} />
        </StartupNotice>
      );
    case StartupState.UPDATE_REQUIRED:
      return null;
    default: {
      const unhandled: never = startupState;
      return unhandled;
    }
  }
}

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

      <StartupStatus startupState={startupState} onRetry={retry} />

      {versionLine !== "" && <Text style={styles.version}>{versionLine}</Text>}
    </View>
  );
}
