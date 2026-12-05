import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  dots: { flexDirection: "row", gap: spacing(2) },
  dot: {
    height: 8, width: 8, borderRadius: radius.full, backgroundColor: colors.textMuted
  },
  dotActive: { width: 24, backgroundColor: colors.blue },
  dotPast: { backgroundColor: "rgba(96,165,250,0.4)" },
});
