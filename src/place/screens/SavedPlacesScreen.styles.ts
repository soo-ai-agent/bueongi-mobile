import { StyleSheet } from "react-native";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { fontSize, colors, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    paddingHorizontal: spacing(4), paddingVertical: spacing(4), flexDirection: "row",
    alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  headerButton: {
    width: 48, height: 48, alignItems: "center", justifyContent: "center"
  },
  headerButtonText: {
    color: colors.textSoft, fontSize: fontSize.display, lineHeight: 32, fontWeight: "600"
  },
  headerTitle: { color: colors.text, fontSize: fontSize.heading, fontWeight: "700" },
  adSlot: { marginBottom: TAB_BAR_HEIGHT },
  scrollContent: { paddingHorizontal: spacing(6), paddingVertical: spacing(8) },
});
