import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  resultList: { paddingTop: spacing(1) },
  stateBox: {
    alignItems: "center", justifyContent: "center", paddingTop: spacing(20),
    paddingHorizontal: spacing(8), gap: spacing(3)
  },
  stateEmoji: { fontSize: 36 },
  stateTitle: {
    color: colors.text, fontSize: fontSize.body, fontWeight: "700", textAlign: "center"
  },
  stateDesc: {
    color: colors.textDim, fontSize: fontSize.small, textAlign: "center", lineHeight: 20
  },
  retryButton: {
    marginTop: spacing(1), backgroundColor: colors.primary, borderRadius: radius.md,
    paddingHorizontal: spacing(5), paddingVertical: spacing(3)
  },
  retryButtonText: { color: colors.primaryInk, fontSize: fontSize.small, fontWeight: "700" },
  pressed: { opacity: 0.85 },
});
