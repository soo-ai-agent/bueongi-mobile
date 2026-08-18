import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  /**
   * 광고 독 — 화면 폭을 가득 쓰는 적응형 배너를 앱 톤의 패널에 얹는다.
   *
   * 좌우 여백을 준 카드에 넣으면 배너가 카드보다 넓어 잘린다(광고를 자르는 것은 AdMob 정책 위반).
   * 그래서 폭은 화면 전체를 쓰고, 위 모서리만 둥글려 하단 탭 바 위에 붙는 독처럼 보이게 한다.
   * 광고가 실제로 들어올 때만 자리를 잡는다 — 빈 지면으로 지도를 가리지 않는다.
   */
  dock: {
    backgroundColor: "rgba(30,41,59,0.96)", borderTopWidth: 1, borderTopColor: colors.panelSoft,
    borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing(1)
  },
  labelRow: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: spacing(4),
    paddingTop: spacing(1), paddingBottom: 2
  },
  label: {
    color: colors.textMuted, fontSize: 10, fontWeight: "800", letterSpacing: 0.4
  },
  frame: { alignItems: "center", justifyContent: "center" },
  // Expo Go 전용 자리 표시 — 실제 광고와 헷갈리지 않게 점선·안내 문구를 쓴다.
  placeholder: {
    height: 52, marginHorizontal: spacing(4), marginBottom: spacing(1), borderStyle: "dashed",
    borderWidth: 1, borderColor: colors.panelSoft, borderRadius: radius.md, alignItems: "center",
    justifyContent: "center"
  },
  placeholderText: { color: colors.textMuted, fontSize: 12, fontWeight: "600" },
});
