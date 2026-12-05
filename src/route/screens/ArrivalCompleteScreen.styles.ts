import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bgElevated },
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
    owl: { width: 56, height: 56 },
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
}
