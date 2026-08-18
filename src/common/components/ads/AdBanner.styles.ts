import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  /**
   * 광고 띠 — 하단 탭 바와 같은 전면폭 패널이다(둘이 이어져 하나의 하단 영역으로 읽힌다).
   *
   * 좌우 여백을 준 카드에 넣으면 적응형 배너가 카드보다 넓어 잘린다(광고를 자르는 것은 AdMob 정책
   * 위반). 그래서 폭은 화면 전체를 쓰고, 위쪽 모서리만 살짝 둥글려 지도와의 경계를 만든다.
   * 테두리는 실선 1px 대신 hairline 으로 얇게 — 굵은 테두리가 지도 위에서 눈에 띄어 겉돌았다.
   */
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
