import { StyleSheet } from "react-native";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { colors, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    paddingHorizontal: spacing(4), paddingVertical: spacing(4), flexDirection: "row",
    alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  headerButton: {
    width: 40, height: 40, alignItems: "center", justifyContent: "center"
  },
  headerButtonText: {
    color: colors.textSoft, fontSize: 32, lineHeight: 32, fontWeight: "600"
  },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  // 광고는 탭 바 바로 위에 띄운다 — 목록 끝이 광고에 가리지 않게 아래 여백을 그만큼 준다.
  adSlot: {
    position: "absolute", left: 0, right: 0, bottom: TAB_BAR_HEIGHT
  },
  scrollContent: {
    paddingHorizontal: spacing(6), paddingVertical: spacing(8), paddingBottom: spacing(36)
  },
});
