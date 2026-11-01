import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  resultRow: {
    flexDirection: "row", alignItems: "center", gap: spacing(4), paddingHorizontal: spacing(5),
    paddingVertical: spacing(4), borderBottomWidth: 1, borderBottomColor: colors.border
  },
  resultRowPressed: { backgroundColor: colors.panel },
  resultIcon: {
    width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.panel, borderWidth: 1,
    borderColor: colors.panelSoft, alignItems: "center", justifyContent: "center"
  },
  resultIconText: { fontSize: fontSize.heading },
  resultBody: { flex: 1 },
  resultName: { color: colors.text, fontSize: fontSize.body, fontWeight: "700" },
  resultAddress: { color: colors.textDim, fontSize: 13, marginTop: 2 },
});
