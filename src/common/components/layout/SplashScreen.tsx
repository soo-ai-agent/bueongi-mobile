import Constants from "expo-constants";
import { Platform, StyleSheet, Text, View } from "react-native";
import { colors } from "../../lib/theme";

// 앱 버전 — 빌드에 박힌 값(app.json)이라 네트워크 없이 항상 표시할 수 있다.
const APP_VERSION: string = Constants.expoConfig?.version ?? "";

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🦉</Text>
      <Text style={styles.title}>부엉이</Text>
      <Text style={styles.description}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>
      {APP_VERSION !== "" && <Text style={styles.version}>v{APP_VERSION}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg
  },
  emoji: {
    fontSize: 72,
  },
  title: {
    marginTop: 20, color: colors.text,
    fontFamily: Platform.OS === "ios" ? "Arial Rounded MT Bold" : "sans-serif-condensed",
    fontSize: 32, fontWeight: "800", letterSpacing: 1
  },
  description: {
    marginTop: 14, color: colors.textDim, fontSize: 15, fontWeight: "400", lineHeight: 24,
    letterSpacing: 0.2, textAlign: "center"
  },
  version: {
    position: "absolute", bottom: 48, color: colors.textMuted, fontSize: 12, fontWeight: "500",
    letterSpacing: 0.4
  },
});
