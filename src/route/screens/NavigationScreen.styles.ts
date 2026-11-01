import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

const banner = {
  marginTop: spacing(3), marginHorizontal: spacing(4), borderWidth: 1, borderRadius: radius.md,
  paddingHorizontal: spacing(4), paddingVertical: spacing(3),
};
const bannerText = { fontSize: fontSize.small, fontWeight: "700", textAlign: "center" } as const;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  map: { ...StyleSheet.absoluteFillObject },
  topSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  topRow: { paddingHorizontal: spacing(3), paddingTop: spacing(3) },
  backButton: {
    width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.mapSurface,
    alignItems: "center", justifyContent: "center",
  },
  backButtonText: { color: colors.textLight, fontSize: 30, lineHeight: 30, fontWeight: "600" },
  watchingBanner: {
    ...banner, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing(2),
    backgroundColor: colors.primaryDeep, borderColor: colors.primary
  },
  watchingOwl: { width: 20, height: 20 },
  watchingText: { ...bannerText, flexShrink: 1, color: colors.primarySoft },
  shareExpiredBanner: { ...banner, backgroundColor: colors.dangerDeep, borderColor: colors.dangerBorder },
  shareExpiredText: { ...bannerText, color: colors.dangerSoft },
  shareDelayedBanner: { ...banner, backgroundColor: colors.amberDeep, borderColor: colors.amber },
  shareDelayedText: { ...bannerText, color: colors.amberSoft },
  lateArrivalCard: {
    marginTop: spacing(3), marginHorizontal: spacing(4), backgroundColor: colors.bgElevated,
    borderWidth: 1, borderColor: colors.amberBorder, borderRadius: radius.lg,
    paddingHorizontal: spacing(4), paddingVertical: spacing(4),
  },
  lateArrivalTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  lateArrivalDesc: { color: colors.textSoft, fontSize: 13, marginTop: spacing(1), lineHeight: 18 },
  lateArrivalActions: { flexDirection: "row", gap: spacing(2), marginTop: spacing(3) },
  lateArrivalNotify: {
    flex: 1, height: 44, borderRadius: radius.md, backgroundColor: colors.amber,
    alignItems: "center", justifyContent: "center",
  },
  lateArrivalNotifyText: { color: colors.amberInk, fontSize: fontSize.small, fontWeight: "800" },
  lateArrivalClose: {
    height: 44, paddingHorizontal: spacing(4), borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.panelSoft, alignItems: "center", justifyContent: "center",
  },
  lateArrivalCloseText: { color: colors.textMuted, fontSize: fontSize.small, fontWeight: "700" },
  lateArrivalPressed: { opacity: 0.85 },
  bottomSafe: { position: "absolute", left: 0, right: 0, bottom: 0 },
  emergencyButton: {
    alignSelf: "flex-end", width: 64, height: 64, borderRadius: radius.full,
    backgroundColor: colors.danger, alignItems: "center", justifyContent: "center",
    marginRight: spacing(5), marginBottom: spacing(4),
  },
  emergencyButtonText: { color: colors.text, fontSize: 34, fontWeight: "700", lineHeight: 38 },
  emergencyPressed: { opacity: 0.85 },
  guideCard: {
    marginHorizontal: spacing(4), marginBottom: spacing(3), backgroundColor: colors.bgElevated,
    borderWidth: 1, borderColor: colors.panelSoft, borderRadius: radius.lg,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3), flexDirection: "row",
    alignItems: "flex-start", gap: spacing(3),
  },
  guideDistance: { color: colors.primary, fontSize: fontSize.heading, fontWeight: "800", lineHeight: 22 },
  guideText: {
    flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.body, fontWeight: "700", lineHeight: 22,
  },
  bottomBar: {
    backgroundColor: colors.bgElevated, borderTopLeftRadius: 32, borderTopRightRadius: 32,
    borderTopWidth: 1, borderTopColor: colors.panelSoft, paddingHorizontal: spacing(6),
    paddingTop: spacing(5), paddingBottom: spacing(6),
  },
  remainingRow: { flexDirection: "row", alignItems: "baseline", gap: spacing(2), marginBottom: spacing(4) },
  minutes: { color: colors.amber, fontSize: 40, fontWeight: "800" },
  minutesUnit: { color: colors.textDim, fontSize: fontSize.title, fontWeight: "800" },
  almost: { color: colors.text, fontSize: 28, fontWeight: "800" },
  remainingMeta: { color: colors.textSoft, fontSize: 17, fontWeight: "600" },
  buttonRow: { flexDirection: "row", gap: spacing(3) },
  shareButton: {
    minHeight: 56, paddingHorizontal: spacing(6), borderRadius: radius.lg, borderWidth: 1,
    borderColor: colors.panelSoft, backgroundColor: colors.surfaceTint, alignItems: "center",
    justifyContent: "center",
  },
  shareButtonText: { color: colors.text, fontSize: fontSize.body, fontWeight: "700" },
  arriveButton: {
    flex: 1, minHeight: 56, borderRadius: radius.lg, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center",
  },
  arriveButtonText: { color: colors.primaryInk, fontSize: 17, fontWeight: "800" },
  pressed: { opacity: 0.85 },
});
