import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../../shared/lib/theme";

export const styles = StyleSheet.create({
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
  pressed: { opacity: 0.85 },
});
