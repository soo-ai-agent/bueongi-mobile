import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/theme";

/** 화면이 하단 겹침(광고 자리 등)을 계산할 때 쓴다. */
export const TAB_BAR_HEIGHT: number = 54 + spacing(1) * 2;

export const styles = StyleSheet.create({
  // 안전영역까지 같은 색으로 칠한다 — 비워 두면 지도가 비쳐 광고 띠와 이어져 보이지 않는다.
  safe: {
    position: "absolute", right: 0, bottom: 0, left: 0, backgroundColor: colors.bgElevated
  },
  bar: {
    flexDirection: "row", paddingVertical: spacing(1), paddingHorizontal: spacing(2),
    backgroundColor: colors.bgElevated, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.panelSoft
  },
  item: {
    flex: 1, height: 54, alignItems: "center", justifyContent: "center", gap: spacing(1),
    borderRadius: radius.md
  },
  itemActive: { backgroundColor: "rgba(16,185,129,0.14)" },
  icon: { fontSize: 20 },
  iconActive: { color: colors.primary, fontSize: 20 },
  label: { color: colors.textDim, fontSize: 11, fontWeight: "600" },
  labelActive: { color: colors.primary, fontSize: 11, fontWeight: "700" },
  pressed: { opacity: 0.85 },
});
