import { Image, Pressable, Text, View } from "react-native";
import { useFonts } from "expo-font";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { StartupMessages } from "../../enums/messages";
import { API_BASE_URL } from "../../lib/config";
import { OWL_STATIC_DATA_URI } from "../../lib/owlStaticImage";
import { styles } from "./SplashScreen.styles";

interface Props {
  infoLine: string | null;
  /** 서버에 못 닿았을 때만 안내와 다시 시도를 띄운다. */
  serverUnreachable: boolean;
  onRetry: () => void;
}

export function SplashScreen({ infoLine, serverUnreachable, onRetry }: Props) {
  const [fontsLoaded] = useFonts({ Jua_400Regular, GowunDodum_400Regular });

  return (
    <View style={styles.container}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.logo} />
      <Text style={[styles.title, fontsLoaded && styles.titleFont]}>부엉이</Text>
      <Text style={[styles.description, fontsLoaded && styles.descriptionFont]}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>

      {serverUnreachable && (
        <View style={styles.offline}>
          <Text style={styles.offlineTitle}>{StartupMessages.SERVER_UNREACHABLE_TITLE}</Text>
          <Text style={styles.offlineBody}>{StartupMessages.SERVER_UNREACHABLE_BODY}</Text>
          {/* 어느 주소로 걸었는지 — 개발 중 주소가 낡아 못 닿는 경우를 바로 알아보게 한다. */}
          <Text style={styles.offlineTarget}>{API_BASE_URL}</Text>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel={StartupMessages.RETRY}
            style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
          >
            <Text style={styles.retryText}>{StartupMessages.RETRY}</Text>
          </Pressable>
        </View>
      )}

      {infoLine !== null && <Text style={styles.version}>{infoLine}</Text>}
    </View>
  );
}
