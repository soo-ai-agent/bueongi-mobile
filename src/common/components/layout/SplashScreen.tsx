import { Image, StyleSheet, Text, View } from "react-native";
import { useFonts } from "expo-font";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { useAppInfo } from "../../hooks/useAppInfo";
import { colors } from "../../lib/theme";

export function SplashScreen() {
  const { infoLine } = useAppInfo();
  const [fontsLoaded] = useFonts({ Jua_400Regular, GowunDodum_400Regular });

  return (
    <View style={styles.container}>
      <Image source={require("../../../../assets/splash-icon.png")} style={styles.logo} />
      <Text style={[styles.title, fontsLoaded && styles.titleFont]}>부엉이</Text>
      <Text style={[styles.description, fontsLoaded && styles.descriptionFont]}>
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
  logo: {
    width: 110, height: 110,
  },
  title: {
    marginTop: 20, color: colors.text, fontSize: 34, fontWeight: "800", letterSpacing: 1
  },
  titleFont: { fontFamily: "Jua_400Regular", fontWeight: "normal", letterSpacing: 2 },
  description: {
    marginTop: 14, color: colors.textDim, fontSize: 15, fontWeight: "400", lineHeight: 24,
    letterSpacing: 0.2, textAlign: "center"
  },
  descriptionFont: { fontFamily: "GowunDodum_400Regular", letterSpacing: 0.4 },
  version: {
    position: "absolute", bottom: 48, color: colors.textMuted, fontSize: 12, fontWeight: "500",
    letterSpacing: 0.4
  },
});
