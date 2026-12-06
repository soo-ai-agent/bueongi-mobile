import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  originCard: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), gap: spacing(2)
  },
  originTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
  originDesc: { color: colors.textSoft, fontSize: 14, lineHeight: 20 },
  errorText: {
    color: colors.rose, fontSize: 14, lineHeight: 20, marginTop: spacing(1)
  },
  loadingRow: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingVertical: spacing(2)
  },
  loadingText: { color: colors.textDim, fontSize: 14 },
  errorBox: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), alignItems: "center", gap: spacing(3)
  },
  errorBoxText: {
    color: colors.text, fontSize: 15, fontWeight: "600", textAlign: "center"
  },
  retryButton: {
    backgroundColor: colors.blue, borderRadius: radius.md, paddingHorizontal: spacing(5),
    paddingVertical: spacing(3)
  },
  retryButtonText: { color: colors.white, fontSize: 14, fontWeight: "700" },
  cta: {
    width: "100%", height: 52, backgroundColor: colors.primary, borderRadius: radius.md,
    alignItems: "center", justifyContent: "center", marginTop: spacing(2)
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: colors.primaryInk, fontSize: 16, fontWeight: "800" },
  pressed: { opacity: 0.85 },
  linkButton: { alignItems: "center", paddingVertical: spacing(2) },
  linkText: {
    color: colors.blue, fontSize: 14, fontWeight: "600", textDecorationLine: "underline"
  },
});
