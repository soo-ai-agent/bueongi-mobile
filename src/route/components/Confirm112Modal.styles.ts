import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.backdrop, justifyContent: "flex-end" },
  backdropTouch: StyleSheet.absoluteFillObject,
  introduction: { alignItems: "flex-start", gap: getSpacing(3), marginTop: getSpacing(1) },
  icon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.dangerGlass,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, ...font.bold },
  body: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  location: {
    gap: getSpacing(1),
    padding: getSpacing(4),
    backgroundColor: colors.panelInner,
    borderRadius: radius.medium,
  },
  locationLabel: { color: colors.textDim, fontSize: fontSize.small, ...font.semibold },
  locationText: { color: colors.text, fontSize: fontSize.button, lineHeight: 24, ...font.bold },
  locationAway: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  shareNotice: { flexDirection: "row", alignItems: "center", gap: getSpacing(2) },
  shareDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.successSoft },
  shareText: { flex: 1, color: colors.textLight, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  actions: { gap: 10 },
  bottomInset: { backgroundColor: colors.sheet },
});

export function getBottomInsetStyle(height: number): StyleProp<ViewStyle> {
  return [styles.bottomInset, { height }];
}
