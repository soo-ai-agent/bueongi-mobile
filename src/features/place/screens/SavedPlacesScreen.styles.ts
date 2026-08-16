import { StyleSheet } from "react-native";
import { colors, spacing } from "../../../shared/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(4),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerButtonText: {
    color: "#cbd5e1",
    fontSize: 32,
    lineHeight: 32,
    fontWeight: "600",
  },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  scrollContent: {
    paddingHorizontal: spacing(6),
    paddingVertical: spacing(8),
    paddingBottom: spacing(24),
  },
});
