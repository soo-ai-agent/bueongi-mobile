import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  form: {
    marginTop: spacing(7), width: "100%", maxWidth: 340, gap: spacing(3)
  },
  input: {
    width: "100%", backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.md, paddingHorizontal: spacing(4), paddingVertical: spacing(3),
    color: colors.text, fontSize: 16
  },
});
