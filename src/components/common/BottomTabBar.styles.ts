import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/common/theme";

export const styles = StyleSheet.create({
  safe: {
    position: "absolute",
    right: spacing(4),
    bottom: 0,
    left: spacing(4),
  },
  bar: {
    flexDirection: "row",
    marginBottom: spacing(2),
    padding: spacing(1),
    backgroundColor: "rgba(30,41,59,0.96)",
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
  },
  item: {
    flex: 1,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing(1),
    borderRadius: radius.md,
  },
  itemActive: { backgroundColor: "rgba(16,185,129,0.14)" },
  icon: { fontSize: 20 },
  iconActive: { color: colors.primary, fontSize: 20 },
  label: { color: colors.textDim, fontSize: 11, fontWeight: "600" },
  labelActive: { color: colors.primary, fontSize: 11, fontWeight: "700" },
  pressed: { opacity: 0.85 },
});
