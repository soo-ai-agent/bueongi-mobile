import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  // 좌우 여백을 주면 적응형 배너가 잘린다 — 광고를 자르는 것은 AdMob 정책 위반이라 전면폭을 쓴다.
  band: {
    backgroundColor: colors.bgElevated, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.panelSoft, borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md
  },
  labelRow: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: spacing(3), paddingTop: 3,
    paddingBottom: 1
  },
  label: {
    color: colors.textMuted, fontSize: 9, fontWeight: "800", letterSpacing: 0.4
  },
  frame: { alignItems: "center", justifyContent: "center" },
  // Expo Go 전용 자리 표시 — 실제 광고와 헷갈리지 않게 점선·안내 문구를 쓴다.
  placeholder: {
    height: 52, marginHorizontal: spacing(3), marginBottom: spacing(1),
    borderStyle: "dashed", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.panelSoft,
    borderRadius: radius.md, alignItems: "center", justifyContent: "center"
  },
  placeholderText: { color: colors.textMuted, fontSize: 12, fontWeight: "600" },
});
