import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: colors.bgElevated, paddingHorizontal: spacing(6)
  },
  backButton: {
    position: "absolute", top: spacing(8), left: spacing(3), zIndex: 10, padding: spacing(2)
  },
  backText: {
    color: colors.textDim, fontSize: 34, lineHeight: 34, fontWeight: "600"
  },
  skipButton: {
    position: "absolute", top: spacing(9), right: spacing(4), zIndex: 10, padding: spacing(1)
  },
  skipText: { color: colors.textDim, fontSize: 14, fontWeight: "500" },
  scrollContent: {
    flexGrow: 1, alignItems: "center", justifyContent: "center", paddingTop: spacing(20),
    paddingBottom: spacing(6)
  },
  heroCircle: {
    padding: spacing(6), borderRadius: radius.full, backgroundColor: colors.panel, borderWidth: 1,
    borderColor: colors.panelSoft, marginBottom: spacing(8)
  },
  heroCircleCompact: { padding: spacing(4), marginBottom: spacing(5) },
  heroEmoji: { fontSize: 56, textAlign: "center" },
  title: {
    color: colors.text, fontSize: 24, fontWeight: "800", textAlign: "center", lineHeight: 30,
    marginBottom: spacing(4)
  },
  desc: { color: "#cbd5e1", fontSize: 17, textAlign: "center", lineHeight: 26 },
  pointsWrap: {
    marginTop: spacing(5), width: "100%", maxWidth: 340, gap: spacing(3)
  },
  pointCard: {
    flexDirection: "row", alignItems: "flex-start", gap: spacing(3), borderRadius: radius.md,
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3)
  },
  pointIconWrap: {
    marginTop: 2, padding: spacing(2), borderRadius: radius.full, backgroundColor: colors.bgElevated
  },
  pointEmoji: { fontSize: 18 },
  pointTextWrap: { flex: 1 },
  pointTitle: {
    color: colors.text, fontWeight: "700", fontSize: 14, marginBottom: 4
  },
  pointText: { color: "#cbd5e1", fontSize: 14, lineHeight: 20 },
  permGranted: {
    marginTop: spacing(6), flexDirection: "row", alignItems: "center", borderRadius: radius.full,
    backgroundColor: "rgba(16,185,129,0.15)", borderWidth: 1, borderColor: "rgba(52,211,153,0.3)",
    paddingHorizontal: spacing(4), paddingVertical: spacing(2)
  },
  permGrantedText: { color: "#6ee7b7", fontWeight: "700", fontSize: 15 },
  permDenied: {
    marginTop: spacing(6), borderRadius: radius.md, backgroundColor: colors.panel, borderWidth: 1,
    borderColor: colors.panelSoft, paddingHorizontal: spacing(4), paddingVertical: spacing(3),
    maxWidth: 320
  },
  permDeniedText: {
    color: "#cbd5e1", fontSize: 14, lineHeight: 20, textAlign: "center"
  },
  form: {
    marginTop: spacing(7), width: "100%", maxWidth: 340, gap: spacing(3)
  },
  input: {
    width: "100%", backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.md, paddingHorizontal: spacing(4), paddingVertical: spacing(3),
    color: colors.text, fontSize: 16
  },
  footer: {
    alignItems: "center", gap: spacing(6), paddingTop: spacing(4), paddingBottom: spacing(4)
  },
  footerActions: { width: "100%", alignItems: "center", gap: spacing(3) },
  dots: { flexDirection: "row", gap: spacing(2) },
  dot: {
    height: 8, width: 8, borderRadius: radius.full, backgroundColor: colors.textMuted
  },
  dotActive: { width: 24, backgroundColor: colors.blue },
  dotPast: { backgroundColor: "rgba(96,165,250,0.4)" },
  cta: {
    width: "100%", backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 18,
    alignItems: "center"
  },
  ctaPressed: { opacity: 0.85 },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: colors.primaryInk, fontSize: 18, fontWeight: "800" },
  textLink: {
    color: colors.textDim, fontSize: 14, fontWeight: "500", paddingVertical: spacing(1)
  },
});
