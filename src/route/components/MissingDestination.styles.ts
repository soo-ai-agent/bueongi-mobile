import { StyleSheet } from "react-native";
import { type Colors, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: {
      flex: 1, backgroundColor: colors.bgElevated, alignItems: "center", justifyContent: "center",
      padding: spacing(8), gap: spacing(3)
    },
    emoji: { fontSize: 48 },
    title: { color: colors.text, fontSize: 20, fontWeight: "800" },
    description: {
      color: colors.textDim, fontSize: 15, textAlign: "center", marginBottom: spacing(4)
    },
    action: { width: "100%" },
  });
}
