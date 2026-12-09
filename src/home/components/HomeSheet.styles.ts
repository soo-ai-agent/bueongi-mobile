import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const SHORTCUT_CHEVRON_SIZE: number = 22;
export const SHORTCUT_ICON_SIZE: number = 26;
export const RECENT_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, ...font.bold },
  subtitle: { color: colors.textDim, ...font.regular, fontSize: 14, lineHeight: 21 },
  shortcut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: getSpacing(4),
    paddingLeft: 18,
    paddingRight: getSpacing(4),
    backgroundColor: colors.primary,
    borderRadius: radius.large,
  },
  shortcutIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.onPrimaryGlass,
    alignItems: "center",
    justifyContent: "center",
  },
  shortcutBody: { flex: 1, minWidth: 0 },
  shortcutTitle: { color: colors.onPrimaryText, fontSize: fontSize.subtitle, lineHeight: 27, ...font.bold },
  shortcutSubtitle: { color: colors.onPrimaryTextSoft, ...font.regular, fontSize: 14, lineHeight: 21 },
  recentTitle: { color: colors.textDim, fontSize: 14, ...font.semibold, paddingBottom: 2 },
  recentRow: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 56, padding: getSpacing(1) },
  recentIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  recentName: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.label, ...font.semibold },
  recentDate: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  legalLink: { minHeight: TOUCH_TARGET, alignSelf: "center", justifyContent: "center" },
  legalLinkText: { color: colors.textDim, ...font.regular, fontSize: fontSize.caption },
  pressed: { opacity: PRESSED_OPACITY },
});

export function getShortcutStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.shortcut, getStyleWhen(pressed, styles.pressed)];
}

export function getRecentRowStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.recentRow, getStyleWhen(pressed, styles.pressed)];
}

export function getLegalLinkStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.legalLink, getStyleWhen(pressed, styles.pressed)];
}
