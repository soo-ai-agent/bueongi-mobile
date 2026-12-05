import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    resultList: { paddingTop: spacing(1) },
    stateBox: {
      alignItems: "center", justifyContent: "center", paddingTop: spacing(20),
      paddingHorizontal: spacing(8), gap: spacing(3)
    },
    stateEmoji: { fontSize: 36 },
    stateTitle: {
      color: colors.text, fontSize: 16, fontWeight: "700", textAlign: "center"
    },
    stateDesc: {
      color: colors.textDim, fontSize: 14, textAlign: "center", lineHeight: 20
    },
    retryButton: {
      marginTop: spacing(1), backgroundColor: colors.blue, borderRadius: radius.md,
      paddingHorizontal: spacing(5), paddingVertical: spacing(3)
    },
    retryButtonText: { color: colors.white, fontSize: 14, fontWeight: "700" },
    pressed: { opacity: 0.85 },
  });
}
