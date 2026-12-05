import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  button: {
    marginTop: spacing(4), paddingVertical: spacing(2), paddingHorizontal: spacing(6),
    borderRadius: radius.md, backgroundColor: colors.primary
  },
  pressed: { opacity: 0.85 },
  text: { color: colors.primaryInk, fontSize: 14, fontWeight: "800" },
});
