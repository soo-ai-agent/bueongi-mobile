import { StyleSheet, type ViewStyle } from "react-native";
import { colors, fontSize, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

const iconPreset: ViewStyle = {
  width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.full, alignItems: "center",
  justifyContent: "center", backgroundColor: colors.panel, borderWidth: 2, borderColor: colors.panel
};

export const styles = StyleSheet.create({
  iconPresets: { flexDirection: "row", flexWrap: "wrap", gap: spacing(2) },
  iconPreset,
  iconPresetSelected: { ...iconPreset, borderColor: colors.primary },
  iconPresetText: { fontSize: fontSize.heading },
  formInputs: { flexDirection: "row", gap: spacing(2) },
  input: {
    height: 52, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing(4), color: colors.text, fontSize: fontSize.label
  },
  iconInput: { width: 76, textAlign: "center", paddingHorizontal: spacing(2) },
  labelInput: { flex: 1, minWidth: 0 },
});
