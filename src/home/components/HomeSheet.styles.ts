import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const SHORTCUT_CHEVRON_SIZE: number = 22;
export const SHORTCUT_ICON_SIZE: number = 26;
export const RECENT_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, fontWeight: "700" },
  subtitle: { color: colors.textDim, fontSize: 14, lineHeight: 21 },
  shortcut: {
    flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: spacing(4), paddingLeft: 18,
    paddingRight: spacing(4), backgroundColor: colors.primary, borderRadius: radius.lg
  },
  shortcutIcon: {
    width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.onPrimaryTint,
    alignItems: "center", justifyContent: "center"
  },
  shortcutBody: { flex: 1, minWidth: 0 },
  shortcutTitle: { color: colors.primaryInk, fontSize: fontSize.subtitle, lineHeight: 27, fontWeight: "700" },
  shortcutSubtitle: { color: colors.primaryInkSoft, fontSize: 14, lineHeight: 21 },
  recentTitle: { color: colors.textDim, fontSize: 14, fontWeight: "600", paddingBottom: 2 },
  recentRow: {
    flexDirection: "row", alignItems: "center", gap: 14, minHeight: 56, padding: spacing(1)
  },
  recentIcon: {
    width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.panel, alignItems: "center",
    justifyContent: "center"
  },
  recentName: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.label, fontWeight: "600" },
  recentDate: { color: colors.textDim, fontSize: fontSize.small },
  legalLink: { minHeight: TOUCH_TARGET, alignSelf: "center", justifyContent: "center" },
  legalLinkText: { color: colors.textDim, fontSize: fontSize.caption },
  pressed: { opacity: PRESSED_OPACITY },
});
