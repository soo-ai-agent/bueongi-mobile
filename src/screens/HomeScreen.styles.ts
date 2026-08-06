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
  // 검색 결과는 지도를 덮는다 — 선택 즉시 다음 화면이라 지도를 볼 이유가 없다.
  searchOverlay: {
    position: "absolute",
    top: 96,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bgElevated,
  },

  emergencyButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emergencyIcon: { fontSize: 20 },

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
  searchInput: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    padding: 0,
  },
  searchClear: { color: colors.textDim, fontSize: 18, paddingHorizontal: 4 },

  pressed: { opacity: 0.85 },
});
