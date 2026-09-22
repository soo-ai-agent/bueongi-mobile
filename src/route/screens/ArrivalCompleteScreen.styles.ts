import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  // 내용(부엉이·문구·광고)을 화면 세로 가운데에 둔다 — 내용이 넘치면 스크롤로 자연 전환.
  scrollContent: {
    flexGrow: 1, justifyContent: "center", paddingHorizontal: spacing(6),
    paddingVertical: spacing(6)
  },
  hero: { alignItems: "center" },
  owlBadge: {
    width: 96, height: 96, backgroundColor: colors.panel, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center", marginBottom: spacing(5)
  },
  owl: { fontSize: 44 },
  checkBadge: {
    position: "absolute", bottom: -4, right: -4, width: 32, height: 32,
    backgroundColor: colors.primary, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center", borderWidth: 3, borderColor: colors.bgElevated
  },
  checkMark: { color: colors.white, fontSize: 16, fontWeight: "800" },
  title: {
    color: colors.text, fontSize: 24, fontWeight: "800", marginBottom: spacing(2)
  },
  subtitle: {
    color: colors.textSoft, fontSize: 16, lineHeight: 24, textAlign: "center"
  },
  cta: {
    width: "100%", height: 56, backgroundColor: colors.primary, borderRadius: radius.lg,
    alignItems: "center", justifyContent: "center", marginTop: spacing(6)
  },
  ctaText: { color: colors.primaryInk, fontSize: 17, fontWeight: "800" },
  pressed: { opacity: 0.85 },
  // 지면 크기는 NativeAdCard 가 스스로 잡는다(광고 미가용 빌드에서는 빈 칸을 남기지 않기 위해).
  adSlot: { marginTop: spacing(8) },
  footer: {
    paddingHorizontal: spacing(6), paddingBottom: spacing(8), paddingTop: spacing(2)
  },
  homeButton: {
    width: "100%", height: 56, backgroundColor: colors.primary, borderRadius: radius.lg,
    alignItems: "center", justifyContent: "center"
  },
  homeButtonText: { color: colors.primaryInk, fontSize: 17, fontWeight: "800" },
});
