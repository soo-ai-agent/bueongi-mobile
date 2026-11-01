import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: colors.mapSurface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.primaryBorder, padding: spacing(3)
  },
  mascot: {
    width: 56, height: 56, alignItems: "center", justifyContent: "center",
    borderRadius: radius.md, backgroundColor: colors.primaryTint, marginRight: spacing(3)
  },
  search: { flex: 1, minHeight: 56, flexDirection: "row", alignItems: "center", gap: spacing(2) },
  copy: { flex: 1, minWidth: 0, gap: spacing(1) },
  brand: { color: colors.primaryLight, fontSize: fontSize.caption, fontWeight: "600" },
  title: { color: colors.text, fontSize: fontSize.heading, fontWeight: "700", flexShrink: 1 },
  searchIcon: {
    width: 44, height: 44, borderRadius: radius.full, backgroundColor: colors.amber,
    alignItems: "center", justifyContent: "center"
  },
  pressed: { opacity: 0.75 }
});
