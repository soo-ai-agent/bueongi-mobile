import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing } from "../../common/lib/theme";

export const RESULT_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  resultRow: {
    flexDirection: "row", alignItems: "center", gap: 14, minHeight: 64, paddingVertical: spacing(2),
    paddingHorizontal: spacing(1), borderRadius: 14
  },
  resultRowPressed: { opacity: PRESSED_OPACITY },
  resultIcon: {
    width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.panel, alignItems: "center",
    justifyContent: "center"
  },
  resultBody: { flex: 1, minWidth: 0 },
  resultName: { color: colors.text, fontSize: fontSize.label, fontWeight: "600" },
  resultNameMatch: { color: colors.primary },
  resultAddress: { color: colors.textDim, fontSize: fontSize.small },
  resultDistance: { color: colors.textDim, fontSize: fontSize.small, fontVariant: ["tabular-nums"] },
});
