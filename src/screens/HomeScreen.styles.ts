import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },

  // 지도가 홈의 배경 — 나머지는 그 위에 떠 있는 오버레이다.
  mapFill: { ...StyleSheet.absoluteFillObject },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(2),
    paddingHorizontal: spacing(4),
    paddingTop: spacing(2),
  },
  addPlaceButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  addPlaceIcon: { fontSize: 20 },

  // 지도 위에서 눈에 띄어야 하는 주행동이라 primary 테두리·아이콘 칩으로 띄운다.
  searchTrigger: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(2),
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.4)",
    borderRadius: radius.md,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2),
  },
  searchIconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: "rgba(16,185,129,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchIcon: { fontSize: 20 },
  searchTriggerText: {
    color: colors.textDim,
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  shortcuts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing(2),
    marginTop: spacing(2),
    marginHorizontal: spacing(4),
  },
  // 웹 홈 바로가기 칩과 동일 규격: 알약형 + 아이콘·라벨 가로 배열 + 흰 라벨.
  shortcutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: spacing(2),
    backgroundColor: "rgba(30,41,59,0.95)",
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.full,
  },
  shortcutIcon: { fontSize: 14 },
  shortcutLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  introduction: {
    marginTop: spacing(3),
    marginHorizontal: spacing(4),
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    backgroundColor: "rgba(15,23,42,0.9)",
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.35)",
    borderRadius: radius.md,
  },
  introductionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  introductionText: {
    marginTop: spacing(1),
    color: colors.textDim,
    fontSize: 13,
    lineHeight: 19,
  },
  pressed: { opacity: 0.85 },
});
