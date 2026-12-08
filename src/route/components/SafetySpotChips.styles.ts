import { StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import { colors, font, fontSize, PRESSED_OPACITY, radius, spacing } from "../../common/lib/theme";

const chip: ViewStyle = {
  height: 32,
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
  paddingLeft: spacing(1),
  paddingRight: 10,
  borderRadius: radius.full,
  backgroundColor: colors.bgElevated,
};
const text: TextStyle = { fontSize: fontSize.small, ...font.semibold, color: colors.text };

export const styles = StyleSheet.create({
  root: { gap: 10 },
  chips: { gap: 6, paddingHorizontal: spacing(4) },
  chip,
  pressed: { opacity: PRESSED_OPACITY },
  chipUnknown: {
    ...chip,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.outline,
  },
  icon: { width: 24, height: 24 },
  iconUnknown: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  text,
  textUnknown: { ...text, color: colors.textMuted },
  notice: {
    alignSelf: "flex-start",
    marginLeft: spacing(4),
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(2),
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(3),
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.sm,
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  noticeText: { color: colors.textLight, ...font.regular, fontSize: fontSize.small },
});
