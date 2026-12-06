import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

const card = {
  backgroundColor: colors.bgElevated, borderRadius: radius.lg, shadowColor: colors.shadow, shadowOpacity: 0.5,
  shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8,
};
const bannerIcon = {
  width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.full, alignItems: "center",
  justifyContent: "center",
} as const;
const shareNoticeText = { flex: 1, fontSize: fontSize.body, lineHeight: 22 };

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  topSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  statusWrap: { paddingTop: spacing(4), paddingHorizontal: spacing(4) },
  statusCard: { ...card, paddingVertical: 14, paddingHorizontal: spacing(4), gap: 10 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: spacing(3) },
  statusOwl: { width: 52, height: 52 },
  statusTexts: { flex: 1, minWidth: 0 },
  statusCaption: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  statusHeadline: {
    color: colors.text, fontSize: fontSize.headline, lineHeight: 31, fontWeight: "700",
    fontVariant: ["tabular-nums"]
  },
  emergencyButton: {
    width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.dangerBorder,
    alignItems: "center", justifyContent: "center",
  },
  emergencyNumber: { color: colors.dangerText, fontSize: fontSize.label, lineHeight: 18, fontWeight: "800" },
  emergencyReport: { color: colors.dangerText, fontSize: fontSize.tiny, lineHeight: 13, fontWeight: "600" },
  statusDivider: { height: 1, backgroundColor: colors.border },
  statusMeta: { color: colors.textDim, fontSize: 14, fontVariant: ["tabular-nums"] },
  notices: { paddingHorizontal: spacing(4), paddingTop: 10, gap: 10 },
  exitButton: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.full, backgroundColor: colors.mapSurface,
    alignItems: "center", justifyContent: "center", shadowColor: colors.shadow, shadowOpacity: 0.5,
    shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  watchingBanner: {
    flexDirection: "row", alignItems: "center", gap: spacing(3), padding: 10, backgroundColor: colors.panel,
    borderWidth: 1.5, borderColor: colors.primaryBorder, borderRadius: radius.lg, shadowColor: colors.shadow,
    shadowOpacity: 0.55, shadowRadius: 32, shadowOffset: { width: 0, height: 12 }, elevation: 8,
  },
  watchingOwl: { width: 48, height: 48 },
  watchingTexts: { flex: 1, minWidth: 0 },
  watchingTitle: { color: colors.primary, fontSize: fontSize.label, lineHeight: 22, fontWeight: "700" },
  watchingDesc: { color: colors.textLight, fontSize: fontSize.small },
  banner: { ...card, flexDirection: "row", alignItems: "center", gap: 14, padding: spacing(4) },
  dangerIcon: { ...bannerIcon, backgroundColor: colors.dangerTint },
  warningIcon: { ...bannerIcon, backgroundColor: colors.amberTint },
  bannerText: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.body, lineHeight: 21, fontWeight: "600" },
  lateArrivalCard: { ...card, padding: spacing(4), gap: spacing(1) },
  lateArrivalTitle: { color: colors.amberLight, fontSize: 14, fontWeight: "700" },
  lateArrivalDesc: { color: colors.text, fontSize: fontSize.body, lineHeight: 21, fontWeight: "600" },
  lateArrivalActions: { flexDirection: "row", gap: spacing(2), marginTop: spacing(2) },
  lateArrivalNotify: {
    flex: 1, height: TOUCH_TARGET, borderRadius: radius.sm, backgroundColor: colors.primary, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 6,
  },
  lateArrivalNotifyText: { color: colors.primaryInk, fontSize: 14, fontWeight: "700" },
  lateArrivalClose: {
    height: TOUCH_TARGET, paddingHorizontal: spacing(4), borderRadius: radius.sm, borderWidth: 1.5,
    borderColor: colors.outline, alignItems: "center", justifyContent: "center",
  },
  lateArrivalCloseText: { color: colors.text, fontSize: 14, fontWeight: "600" },
  bottomSafe: { position: "absolute", left: 0, right: 0, bottom: 0 },
  guideCard: {
    ...card, marginHorizontal: spacing(3), marginBottom: spacing(3), borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3), flexDirection: "row", alignItems: "flex-start",
    gap: spacing(3),
  },
  guideDistance: { color: colors.primary, fontSize: fontSize.heading, fontWeight: "700", lineHeight: 24 },
  guideText: {
    flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.label, fontWeight: "600", lineHeight: 24,
  },
  bottomBar: {
    backgroundColor: colors.sheet, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing(5), paddingTop: spacing(5), gap: 10, shadowColor: colors.shadow,
    shadowOpacity: 0.45, shadowRadius: 32, shadowOffset: { width: 0, height: -12 }, elevation: 16,
  },
  shareNotice: { flexDirection: "row", alignItems: "center", gap: spacing(2), paddingBottom: 2 },
  sharedDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.successSoft },
  sharedText: { ...shareNoticeText, color: colors.textLight },
  notSharedText: { ...shareNoticeText, color: colors.textDim },
  pressed: { opacity: PRESSED_OPACITY },
});
