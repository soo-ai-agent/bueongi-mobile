import { StyleSheet } from "react-native";
import { colors, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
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
});
