import { StyleSheet } from "react-native";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: "flex-end" },
  scrimTouch: StyleSheet.absoluteFillObject,
  intro: { gap: getSpacing(2), marginTop: getSpacing(1) },
  title: { color: colors.text, fontSize: fontSize.title, lineHeight: 30, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  points: { padding: getSpacing(4), gap: getSpacing(3), backgroundColor: colors.panelInner, borderRadius: radius.md },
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
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  linkText: { flex: 1, minWidth: 0, color: colors.textLight, ...font.regular, fontSize: fontSize.label },
  copy: {
    height: TOUCH_TARGET,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderRadius: radius.sm,
    backgroundColor: colors.panel,
  },
  copyText: { color: colors.text, ...font.semibold, fontSize: fontSize.body },
  pressed: { opacity: PRESSED_OPACITY },
  actions: { gap: 10 },
  bottomInset: { backgroundColor: colors.sheet },
});
