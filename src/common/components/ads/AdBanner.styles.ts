import { StyleSheet } from "react-native";
import { colors, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  // 광고가 실제로 들어올 때만 자리를 잡는다 — 빈 지면으로 지도를 가리지 않는다.
  // 아래 여백은 하단 탭 바와의 간격 — 광고를 버튼에 바짝 붙이면 오터치를 유발한다(AdMob 정책).
  wrap: {
    alignItems: "center", justifyContent: "center", backgroundColor: colors.bgElevated,
    borderTopWidth: 1, borderTopColor: colors.panelSoft, borderBottomWidth: 1,
    borderBottomColor: colors.panelSoft, marginBottom: spacing(2)
  },
  // Expo Go 전용 자리 표시 — 실제 광고와 헷갈리지 않게 점선·안내 문구를 쓴다.
  placeholder: {
    height: 52, borderStyle: "dashed", borderWidth: 1, borderColor: colors.panelSoft
  },
  placeholderText: { color: colors.textMuted, fontSize: 12, fontWeight: "600" },
});
