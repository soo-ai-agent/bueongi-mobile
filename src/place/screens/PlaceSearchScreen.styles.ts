import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const BACK_ICON_SIZE: number = 24;
export const CLEAR_ICON_SIZE: number = 22;
export const NOTICE_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  searchBar: {
    height: 56, flexDirection: "row", alignItems: "center", gap: spacing(1), marginTop: spacing(4),
    marginHorizontal: spacing(4), paddingRight: 6, backgroundColor: colors.bgElevated, borderWidth: 1.5,
    borderColor: colors.primary, borderRadius: radius.md, shadowColor: colors.shadow, shadowOpacity: 0.5,
    shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8
  },
  barButton: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: "center", justifyContent: "center",
    borderRadius: radius.sm
  },
  pressed: { opacity: PRESSED_OPACITY },
  searchInput: {
    flex: 1, minWidth: 0, height: "100%", color: colors.text, fontSize: fontSize.button, fontWeight: "500",
    padding: 0
  },
  scrollContent: {
    paddingHorizontal: spacing(4), paddingTop: spacing(5), paddingBottom: spacing(6), gap: spacing(5)
  },
  saveNotice: {
    flexDirection: "row", alignItems: "flex-start", gap: spacing(3), backgroundColor: colors.blueTint,
    borderWidth: 1, borderColor: colors.blueBorder, paddingHorizontal: spacing(4), paddingVertical: 14,
    borderRadius: radius.md
  },
  saveNoticeText: { flex: 1, color: colors.textSoft, fontSize: 14, lineHeight: 21 },
  saveNoticeStrong: { color: colors.blue, fontWeight: "700" },
});
