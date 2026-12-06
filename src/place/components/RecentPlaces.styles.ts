import { StyleSheet } from "react-native";
import { colors, fontSize, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  section: { gap: spacing(5) },
  hint: { color: colors.textDim, fontSize: fontSize.body, lineHeight: 22 },
  list: { gap: spacing(1) },
  sectionTitle: { color: colors.textDim, fontSize: 14, fontWeight: "600", paddingBottom: 2 },
  emptyText: { color: colors.textMuted, fontSize: 14, paddingVertical: spacing(2) },
});
