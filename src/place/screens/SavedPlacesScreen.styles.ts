import { StyleSheet } from "react-native";
import { colors, spacing, TAB_BAR_HEIGHT } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  adSlot: { marginBottom: TAB_BAR_HEIGHT },
  scrollContent: { paddingHorizontal: spacing(6), paddingVertical: spacing(8) },
});
