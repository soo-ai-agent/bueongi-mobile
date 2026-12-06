import { StyleSheet } from "react-native";
import { colors, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  section: { padding: spacing(6), gap: spacing(2) },
  sectionTitle: {
    color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: spacing(2)
  },
  emptyText: {
    color: colors.textDim, fontSize: 14, paddingVertical: spacing(4)
  },
});
