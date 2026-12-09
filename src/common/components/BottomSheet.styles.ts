import { StyleSheet } from "react-native";
import { colors, radius, getSpacing } from "../lib/theme";

export const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.extraLarge,
    borderTopRightRadius: radius.extraLarge,
    paddingTop: getSpacing(3),
    paddingHorizontal: getSpacing(5),
    paddingBottom: getSpacing(6),
    gap: getSpacing(4),
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: -12 },
    elevation: 16,
  },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: radius.full, backgroundColor: colors.panelSoft },
});
