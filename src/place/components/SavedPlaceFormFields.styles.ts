import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    iconPresets: { flexDirection: "row", flexWrap: "wrap", gap: spacing(2) },
    iconPreset: {
      width: 40, height: 40, borderRadius: radius.full, alignItems: "center",
      justifyContent: "center", backgroundColor: colors.panel
    },
    iconPresetSelected: { borderWidth: 2, borderColor: colors.primary },
    iconPresetText: { fontSize: 18 },
    formInputs: { flexDirection: "row", gap: spacing(2) },
    input: {
      backgroundColor: colors.panel, borderRadius: radius.sm, paddingHorizontal: spacing(3),
      paddingVertical: spacing(2), color: colors.text, fontSize: 15
    },
    iconInput: { width: 72, textAlign: "center" },
    labelInput: { flex: 1 },
  });
}
