import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: colors.bgElevated
  },
  map: { ...StyleSheet.absoluteFillObject },
  topSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  topRow: { paddingHorizontal: spacing(3), paddingTop: spacing(3) },
  backButton: {
    width: 44, height: 44, borderRadius: radius.full, backgroundColor: "rgba(30,41,59,0.9)",
    alignItems: "center", justifyContent: "center"
  },
  backButtonText: {
    color: "#e2e8f0", fontSize: 30, lineHeight: 30, fontWeight: "600"
  },
  // 배너는 지도 위에 얹히므로 불투명 배경이어야 글자가 읽힌다(반투명은 지도와 섞여 흐려진다).
  watchingBanner: {
    marginTop: spacing(3), marginHorizontal: spacing(4), backgroundColor: "#064e3b",
    borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3)
  },
  watchingText: {
    color: "#d1fae5", fontSize: 14, fontWeight: "700", textAlign: "center"
  },
  shareExpiredBanner: {
    marginTop: spacing(3), marginHorizontal: spacing(4), backgroundColor: "#7f1d1d",
    borderWidth: 1, borderColor: "#fca5a5", borderRadius: radius.md,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3)
  },
  shareExpiredText: {
    color: "#fee2e2", fontSize: 14, fontWeight: "700", textAlign: "center"
  },
  shareDelayedBanner: {
    marginTop: spacing(3), marginHorizontal: spacing(4), backgroundColor: "#78350f",
    borderWidth: 1, borderColor: colors.amber, borderRadius: radius.md,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3)
  },
  shareDelayedText: {
    color: "#fef3c7", fontSize: 14, fontWeight: "700", textAlign: "center"
  },
  checkInCard: {
    marginTop: spacing(3), marginHorizontal: spacing(4), backgroundColor: colors.bgElevated,
    borderWidth: 1, borderColor: "rgba(245,158,11,0.5)", borderRadius: radius.lg,
    paddingHorizontal: spacing(4), paddingVertical: spacing(4)
  },
  checkInTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  checkInDesc: {
    color: "#cbd5e1", fontSize: 13, marginTop: spacing(1), lineHeight: 18
  },
  checkInActions: {
    flexDirection: "row", gap: spacing(2), marginTop: spacing(3)
  },
  checkInNotify: {
    flex: 1, height: 44, borderRadius: radius.md, backgroundColor: colors.amber,
    alignItems: "center", justifyContent: "center"
  },
  checkInNotifyText: { color: "#451a03", fontSize: 14, fontWeight: "800" },
  checkInClose: {
    height: 44, paddingHorizontal: spacing(4), borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.panelSoft, alignItems: "center", justifyContent: "center"
  },
  checkInCloseText: {
    color: colors.textMuted, fontSize: 14, fontWeight: "700"
  },
  checkInPressed: { opacity: 0.85 },
  bottomSafe: {
    ...StyleSheet.absoluteFillObject, justifyContent: "flex-end"
  },
  emergencyButton: {
    alignSelf: "flex-end", width: 64, height: 64, borderRadius: radius.full,
    backgroundColor: colors.danger, alignItems: "center", justifyContent: "center",
    marginRight: spacing(5), marginBottom: spacing(4)
  },
  emergencyButtonText: {
    color: colors.text, fontSize: 34, fontWeight: "700", lineHeight: 38
  },
  emergencyPressed: {
    opacity: 0.85,
  },
  // 다음 안내 — 하단 바 바로 위. 지도 위에 얹히므로 불투명 배경이어야 걸으면서도 읽힌다.
  guideCard: {
    marginHorizontal: spacing(4), marginBottom: spacing(3), backgroundColor: colors.bgElevated,
    borderWidth: 1, borderColor: colors.panelSoft, borderRadius: radius.lg,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3), flexDirection: "row",
    alignItems: "flex-start", gap: spacing(3)
  },
  guideDistance: {
    color: colors.primary, fontSize: 18, fontWeight: "800", lineHeight: 22
  },
  guideText: {
    flex: 1, minWidth: 0, color: colors.text, fontSize: 16, fontWeight: "700", lineHeight: 22
  },
  bottomBar: {
    backgroundColor: colors.panel, borderTopLeftRadius: 32, borderTopRightRadius: 32,
    borderTopWidth: 1, borderTopColor: colors.panelSoft, paddingHorizontal: spacing(6),
    paddingTop: spacing(5), paddingBottom: spacing(6)
  },
  remainingRow: {
    flexDirection: "row", alignItems: "baseline", gap: spacing(2), marginBottom: spacing(4)
  },
  minutes: { color: "#f8fafc", fontSize: 40, fontWeight: "800" },
  minutesUnit: { color: colors.textDim, fontSize: 24, fontWeight: "800" },
  almost: { color: "#f8fafc", fontSize: 28, fontWeight: "800" },
  remainingMeta: { color: "#cbd5e1", fontSize: 17, fontWeight: "600" },
  buttonRow: { flexDirection: "row", gap: spacing(3) },
  shareButton: {
    height: 56, paddingHorizontal: spacing(6), borderRadius: radius.lg, borderWidth: 1,
    borderColor: colors.panelSoft, backgroundColor: "rgba(15,23,42,0.5)", alignItems: "center",
    justifyContent: "center"
  },
  shareButtonText: { color: colors.text, fontSize: 16, fontWeight: "700" },
  arriveButton: {
    flex: 1, height: 56, borderRadius: radius.lg, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center"
  },
  arriveButtonText: {
    color: colors.primaryInk, fontSize: 17, fontWeight: "800"
  },
  pressed: { opacity: 0.85 },
});
