import { StyleSheet } from "react-native";
import {
  colors, fontSize, PRESSED_OPACITY, radius, spacing, TAB_BAR_HEIGHT, TOUCH_TARGET
} from "../../common/lib/theme";

export const ICON_SIZE: number = 20;
const AVATAR_SIZE: number = 48;
const LEGAL_ICON_SIZE: number = 40;
const INPUT_HEIGHT: number = 52;
const INPUT_RADIUS: number = 14;
const ROW_MIN_HEIGHT: number = 56;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  adSlot: { marginBottom: TAB_BAR_HEIGHT },
  scrollContent: { paddingHorizontal: spacing(5), paddingTop: spacing(2), paddingBottom: spacing(6), gap: spacing(3) },
  sectionTitle: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, fontWeight: "700" },
  notice: {
    flexDirection: "row", gap: spacing(3), backgroundColor: colors.blueTint, borderWidth: 1,
    borderColor: colors.blueBorder, padding: spacing(4), borderRadius: radius.md
  },
  noticeText: { flex: 1, color: colors.textLight, fontSize: 14, lineHeight: 21 },
  emptyText: {
    textAlign: "center", color: colors.textDim, fontSize: fontSize.body, paddingVertical: spacing(6)
  },
  unreadable: { alignItems: "center" },
  guardianCard: {
    backgroundColor: colors.bgElevated, borderRadius: radius.lg, paddingVertical: spacing(4),
    paddingLeft: spacing(4), paddingRight: spacing(2), flexDirection: "row", alignItems: "center", gap: 14
  },
  avatar: {
    width: AVATAR_SIZE, height: AVATAR_SIZE, backgroundColor: colors.panel, borderRadius: radius.full,
    alignItems: "center", justifyContent: "center"
  },
  guardianBody: { flex: 1 },
  guardianName: { color: colors.text, fontWeight: "600", fontSize: fontSize.label },
  guardianPhone: { color: colors.textDim, fontSize: fontSize.small, marginTop: 2 },
  removeButton: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.sm, alignItems: "center",
    justifyContent: "center"
  },
  input: {
    width: "100%", height: INPUT_HEIGHT, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border,
    borderRadius: INPUT_RADIUS, paddingHorizontal: spacing(4), color: colors.text, fontSize: fontSize.label
  },
  legalLink: {
    marginTop: spacing(3), minHeight: ROW_MIN_HEIGHT, padding: spacing(1), flexDirection: "row",
    alignItems: "center", gap: 14
  },
  legalIcon: {
    width: LEGAL_ICON_SIZE, height: LEGAL_ICON_SIZE, borderRadius: radius.full, backgroundColor: colors.panel,
    alignItems: "center", justifyContent: "center"
  },
  legalLinkText: { flex: 1, color: colors.text, fontSize: fontSize.label, fontWeight: "600" },
  pressed: { opacity: PRESSED_OPACITY },
});
