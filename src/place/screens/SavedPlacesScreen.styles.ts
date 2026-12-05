import { StyleSheet } from "react-native";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { type Colors, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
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
    adSlot: { marginBottom: TAB_BAR_HEIGHT },
    scrollContent: { paddingHorizontal: spacing(6), paddingVertical: spacing(8) },
  });
}
