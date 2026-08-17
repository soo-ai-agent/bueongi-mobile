import { Image, StyleSheet, Text, View } from "react-native";
import { useFonts } from "expo-font";
import { Jua_400Regular } from "@expo-google-fonts/jua";
import { GowunDodum_400Regular } from "@expo-google-fonts/gowun-dodum";
import { useAppInfo } from "../../hooks/useAppInfo";
import { colors } from "../../lib/theme";

export function SplashScreen() {
  const { infoLine } = useAppInfo();
  // 제목·설명이 서로 다른 전용 서체를 쓴다 — 로드 전 잠깐은 시스템 서체로 그려진다.
  const [fontsLoaded] = useFonts({ Jua_400Regular, GowunDodum_400Regular });

  return (
    <View style={styles.container}>
      {/* 네이티브 스플래시(splash-icon.png)와 같은 아트워크 — 실행 화면에서 그림이 바뀌지 않게. */}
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
  // 주아 — 둥글둥글한 제목 전용 서체(앱 이름의 얼굴). 자체 굵기가 있어 fontWeight 를 끈다.
  titleFont: { fontFamily: "Jua_400Regular", fontWeight: "normal", letterSpacing: 2 },
  description: {
    marginTop: 14, color: colors.textDim, fontSize: 15, fontWeight: "400", lineHeight: 24,
    letterSpacing: 0.2, textAlign: "center"
  },
  // 고운돋움 — 부드러운 본문 전용 서체. 제목과 확실히 구분된다.
  descriptionFont: { fontFamily: "GowunDodum_400Regular", letterSpacing: 0.4 },
  version: {
    position: "absolute", bottom: 48, color: colors.textMuted, fontSize: 12, fontWeight: "500",
    letterSpacing: 0.4
  },
});
