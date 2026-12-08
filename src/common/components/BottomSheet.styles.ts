import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../lib/theme";

export const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing(3),
    paddingHorizontal: spacing(5),
    paddingBottom: spacing(6),
    gap: spacing(4),
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: -12 },
    elevation: 16,
  },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: radius.full, backgroundColor: colors.panelSoft },
});
