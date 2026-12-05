import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    resultRow: {
      flexDirection: "row", alignItems: "center", gap: spacing(4), paddingHorizontal: spacing(5),
      paddingVertical: spacing(4), borderBottomWidth: 1, borderBottomColor: "rgba(51,65,85,0.5)"
    },
    resultRowPressed: { backgroundColor: colors.panel },
    resultIcon: {
      width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.panel, borderWidth: 1,
      borderColor: colors.panelSoft, alignItems: "center", justifyContent: "center"
    },
    resultIconText: { fontSize: 18 },
    resultBody: { flex: 1 },
    resultName: { color: colors.text, fontSize: 16, fontWeight: "700" },
    resultAddress: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  });
}
