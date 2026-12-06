import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const ctaStyles = StyleSheet.create({
  cta: {
    width: "100%", height: 52, backgroundColor: colors.primary, borderRadius: radius.md,
    alignItems: "center", justifyContent: "center", marginTop: spacing(2)
  },
  ctaText: { color: colors.primaryInk, fontSize: 16, fontWeight: "800" },
});
