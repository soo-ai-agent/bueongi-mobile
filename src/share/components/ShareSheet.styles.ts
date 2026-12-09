import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { colors, font, fontSize, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.backdrop, justifyContent: "flex-end" },
  backdropTouch: StyleSheet.absoluteFillObject,
  introduction: { gap: getSpacing(2), marginTop: getSpacing(1) },
  title: { color: colors.text, fontSize: fontSize.title, lineHeight: 30, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  points: {
    padding: getSpacing(4),
    gap: getSpacing(3),
    backgroundColor: colors.panelInner,
    borderRadius: radius.medium,
  },
  point: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  pointText: { flex: 1, color: colors.text, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  linkGroup: { gap: getSpacing(2) },
  linkLabel: { color: colors.textDim, fontSize: fontSize.small, ...font.semibold },
  linkField: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(2),
    paddingLeft: getSpacing(4),
    paddingRight: 6,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
  },
  linkText: { flex: 1, minWidth: 0, color: colors.textLight, ...font.regular, fontSize: fontSize.label },
  copy: {
    height: TOUCH_TARGET,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderRadius: radius.small,
    backgroundColor: colors.panel,
  },
  copyText: { color: colors.text, ...font.semibold, fontSize: fontSize.body },
  actions: { gap: 10 },
  bottomInset: { backgroundColor: colors.sheet },
});

export function getBottomInsetStyle(height: number): StyleProp<ViewStyle> {
  return [styles.bottomInset, { height }];
}
