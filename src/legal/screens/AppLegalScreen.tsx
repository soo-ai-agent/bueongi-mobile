import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { OSS_LICENSES } from "../lib/ossLicenses";
import { createStyles } from "./AppLegalScreen.styles";
import { useStyles } from "../../common/lib/theme";

type Props = NativeStackScreenProps<RootStackParamList, "AppLegal">;

export function AppLegalScreen({ navigation }: Props) {
  const styles = useStyles(createStyles);
  const licenseRows: ReactElement[] = [];
  for (const row of OSS_LICENSES) {
    licenseRows.push(
      <View key={row.name} style={styles.itemRow}>
        <Text style={styles.itemName}>{row.name} {row.version}</Text>
        <Text style={styles.itemLicense}>{row.license}</Text>
      </View>,
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="뒤로 가기">
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <Text style={styles.title}>권한·라이선스 안내</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>앱이 사용하는 권한</Text>
          <Text style={styles.body}>
            • 위치(사용 중): 현재 위치 기반 안심 경로 안내와 지도 표시에 사용해요.{"\n"}
            • 위치(백그라운드): 안심귀가 위치 공유 중에만, 화면이 꺼져도 보호자에게 위치를
            계속 보내기 위해 사용해요. 공유를 시작할 때 별도로 동의를 받고, 공유가 끝나면
            멈춰요.{"\n"}
            • 알림(포그라운드 서비스): 위치 공유가 진행 중임을 상단 알림으로 표시해요.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>외부 서비스·데이터 출처</Text>
          <Text style={styles.body}>
            • 지도: Kakao Maps (카카오){"\n"}
            • 보행 경로 탐색: Tmap (SK open API){"\n"}
            • 안심 시설 데이터: 공공데이터포털·서울 열린데이터광장·경찰청 생활안전지도
            (공공누리 출처표시){"\n"}
            • 아동안전지킴이집: 안전Dream 안전지도 [자료 출처: 경찰청]{"\n"}
            • 광고: Google AdMob — 광고 식별자가 광고 제공에 사용될 수 있어요.{"\n"}
            • 부엉이 그림: Google Noto Animated Emoji (CC BY 4.0){"\n"}
            • 위치 공유 시 현재 위치가 부엉이 서버로 전송되며, 공유 만료 후 조회할 수 없어요.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>오픈소스 라이선스</Text>
          <Text style={styles.body}>
            이 앱은 아래 오픈소스 소프트웨어를 사용하며, 각 라이선스 조건을 따릅니다.
          </Text>
          {licenseRows}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
