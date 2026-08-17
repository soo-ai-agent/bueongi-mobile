import { StyleSheet } from "react-native";
import { colors } from "../../lib/theme";

export const styles = StyleSheet.create({
  // 광고가 실제로 들어올 때만 자리를 잡는다 — 빈 지면으로 지도를 가리지 않는다.
  wrap: {
    alignItems: "center", justifyContent: "center", backgroundColor: colors.bgElevated,
    borderTopWidth: 1, borderTopColor: colors.panelSoft
  },
});
