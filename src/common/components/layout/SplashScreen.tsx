import { Platform, StyleSheet, Text, View } from "react-native";
import { useAppInfo } from "../../hooks/useAppInfo";
import { colors } from "../../lib/theme";

export function SplashScreen() {
  const { infoLine } = useAppInfo();

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🦉</Text>
      <Text style={styles.title}>부엉이</Text>
      <Text style={styles.description}>
        늦은 밤에도 안심할 수 있도록{"\n"}밝고 안전한 귀갓길을 안내해요
      </Text>
      {infoLine !== null && <Text style={styles.version}>{infoLine}</Text>}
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
