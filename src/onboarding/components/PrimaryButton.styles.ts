import { StyleSheet } from "react-native";
import { type Colors, radius } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    cta: {
      width: "100%", backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 18,
      alignItems: "center"
    },
    ctaPressed: { opacity: 0.85 },
    ctaDisabled: { opacity: 0.6 },
    ctaText: { color: colors.primaryInk, fontSize: 18, fontWeight: "800" },
  });
}
