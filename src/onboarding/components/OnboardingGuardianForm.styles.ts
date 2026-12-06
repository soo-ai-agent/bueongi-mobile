import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

const INPUT_HEIGHT: number = 56;

export const styles = StyleSheet.create({
  form: { width: "100%", gap: spacing(3) },
  input: {
    width: "100%", height: INPUT_HEIGHT, backgroundColor: colors.bgElevated, borderRadius: radius.md,
    paddingHorizontal: spacing(4), color: colors.text, fontSize: fontSize.button
  },
});
