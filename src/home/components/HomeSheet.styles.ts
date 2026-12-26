import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const SHORTCUT_CHEVRON_SIZE: number = 22;
export const SHORTCUT_EDIT_SIZE: number = 20;
export const SHORTCUT_ICON_SIZE: number = 26;
export const LEGAL_LINK_TOUCH_SPACE: number = 14;

export const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, ...font.bold },
  subtitle: { color: colors.textDim, ...font.regular, fontSize: 14, lineHeight: 21 },
  shortcut: { flexDirection: "row", backgroundColor: colors.primary, borderRadius: radius.large },
  shortcutMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: getSpacing(4),
    paddingLeft: 18,
    paddingRight: getSpacing(4),
  },
  shortcutEdit: { width: 56, alignItems: "center", justifyContent: "center" },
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
  legalLink: { alignSelf: "center" },
  legalLinkText: { color: colors.textDim, ...font.regular, fontSize: fontSize.caption, lineHeight: 16 },
});
