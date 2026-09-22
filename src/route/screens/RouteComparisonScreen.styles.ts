import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.panel },
  map: { ...StyleSheet.absoluteFillObject },
  headerSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  header: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(3),
    paddingTop: spacing(3)
  },
  endpointPill: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: spacing(2),
    paddingHorizontal: spacing(4), paddingVertical: spacing(3),
    backgroundColor: "rgba(30,41,59,0.92)", borderRadius: radius.full, borderWidth: 1,
    borderColor: colors.panelSoft
  },
  endpointText: {
    flex: 1, color: colors.text, fontSize: 14, fontWeight: "700"
  },
  endpointEdit: { color: colors.blue, fontSize: 13, fontWeight: "700" },
  sheetSafe: {
    ...StyleSheet.absoluteFillObject, justifyContent: "flex-end"
  },
  sheet: {
    maxHeight: "42%", backgroundColor: colors.bgElevated, borderTopLeftRadius: 32,
    borderTopRightRadius: 32, borderTopWidth: 1, borderTopColor: colors.border,
    paddingBottom: spacing(4)
  },
  handle: {
    alignSelf: "center", width: 48, height: 6, backgroundColor: colors.panelSoft,
    borderRadius: radius.full, marginTop: spacing(3)
  },
  sheetContent: {
    paddingHorizontal: spacing(4), paddingTop: spacing(3), gap: spacing(3)
  },
  originCard: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), gap: spacing(2)
  },
  originTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
  originDesc: { color: colors.textSoft, fontSize: 14, lineHeight: 20 },
  errorText: {
    color: colors.rose, fontSize: 14, lineHeight: 20, marginTop: spacing(1)
  },
  loadingRow: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingVertical: spacing(2)
  },
  loadingText: { color: colors.textDim, fontSize: 14 },
  errorBox: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), alignItems: "center", gap: spacing(3)
  },
  errorBoxText: {
    color: colors.text, fontSize: 15, fontWeight: "600", textAlign: "center"
  },
  retryButton: {
    backgroundColor: colors.blue, borderRadius: radius.md, paddingHorizontal: spacing(5),
    paddingVertical: spacing(3)
  },
  retryButtonText: { color: colors.white, fontSize: 14, fontWeight: "700" },
  optionCard: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(4), gap: spacing(2)
  },
  optionCardActive: { borderColor: "rgba(96,165,250,0.5)" },
  optionHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing(3)
  },
  optionTitleWrap: { flex: 1, minWidth: 0 },
  optionName: { color: colors.text, fontSize: 18, fontWeight: "700" },
  optionNameActive: { color: colors.blue },
  optionMeta: { color: colors.textDim, fontSize: 14, marginTop: 2 },
  detailButton: {
    backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: spacing(4),
    paddingVertical: spacing(2)
  },
  detailButtonText: {
    color: colors.primaryInk, fontSize: 14, fontWeight: "800"
  },
  scoreLine: { marginTop: spacing(1) },
  scoreLabel: { color: colors.textDim, fontSize: 14 },
  scoreValue: { color: colors.primary, fontSize: 16, fontWeight: "800" },
  tagRow: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(1)
  },
  tag: {
    backgroundColor: colors.bgElevated, borderRadius: radius.sm, paddingHorizontal: spacing(2),
    paddingVertical: 4
  },
  tagText: { color: colors.textSoft, fontSize: 12, fontWeight: "600" },
  safetySpotRow: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(1)
  },
  safetySpotChip: {
    backgroundColor: "rgba(71,85,105,0.5)", borderRadius: radius.sm, paddingHorizontal: spacing(2),
    paddingVertical: 4
  },
  safetySpotChipText: { color: colors.textLight, fontSize: 11, fontWeight: "600" },
  cta: {
    width: "100%", height: 52, backgroundColor: colors.primary, borderRadius: radius.md,
    alignItems: "center", justifyContent: "center", marginTop: spacing(2)
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: colors.primaryInk, fontSize: 16, fontWeight: "800" },
  pressed: { opacity: 0.85 },
  linkButton: { alignItems: "center", paddingVertical: spacing(2) },
  linkText: {
    color: colors.blue, fontSize: 14, fontWeight: "600", textDecorationLine: "underline"
  },
});
