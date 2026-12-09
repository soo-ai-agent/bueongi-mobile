import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const CLOSE_ICON_SIZE: number = 22;

export const styles = StyleSheet.create({
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
    marginHorizontal: getSpacing(3),
    marginBottom: 10,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: getSpacing(1),
    backgroundColor: colors.panel,
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    borderRadius: radius.large,
    shadowColor: colors.shadow,
    shadowOpacity: 0.55,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  owl: { width: 48, height: 48 },
  texts: { flex: 1, minWidth: 0 },
  title: { color: colors.primary, fontSize: fontSize.label, lineHeight: 22, ...font.bold },
  description: { color: colors.textLight, ...font.regular, fontSize: fontSize.small },
  close: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
});
