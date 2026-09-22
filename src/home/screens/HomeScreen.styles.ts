import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },

  // 지도가 홈의 배경 — 나머지는 그 위에 떠 있는 오버레이다.
  mapFill: { ...StyleSheet.absoluteFillObject },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0 },
  topRow: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(4),
    paddingTop: spacing(2)
  },

  // 지도 위에서 눈에 띄어야 하는 주행동이라 primary 테두리·아이콘 칩으로 띄운다.
  searchTrigger: {
    flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: spacing(2),
    backgroundColor: colors.panel, borderWidth: 1, borderColor: "rgba(16,185,129,0.4)",
    borderRadius: radius.md, paddingHorizontal: spacing(3), paddingVertical: spacing(2)
  },
  searchOwl: { width: 34, height: 34 },
  searchIconWrap: {
    width: 34, height: 34, borderRadius: radius.full, backgroundColor: "rgba(16,185,129,0.15)",
    alignItems: "center", justifyContent: "center"
  },
  searchIcon: { fontSize: 20 },
  searchTriggerText: {
    color: colors.textDim, fontSize: 16, fontWeight: "600", flex: 1
  },
  pressed: { opacity: 0.85 },
  // 하단 광고 자리 — 탭 바 위. 광고가 없으면 AdBanner 가 아무 높이도 잡지 않는다.
  // 광고 독은 화면 바닥에 붙고, 배경이 탭 바 뒤까지 이어진다(광고가 없으면 아무 높이도 잡지 않는다).
  adSlot: {
    position: "absolute", left: 0, right: 0, bottom: 0
  },
});
