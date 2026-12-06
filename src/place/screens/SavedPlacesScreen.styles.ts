import { StyleSheet } from "react-native";
import { colors, spacing, TAB_BAR_HEIGHT } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  adSlot: { marginBottom: TAB_BAR_HEIGHT },
  scrollContent: { paddingHorizontal: spacing(5), paddingTop: spacing(2), paddingBottom: spacing(6) },
});
