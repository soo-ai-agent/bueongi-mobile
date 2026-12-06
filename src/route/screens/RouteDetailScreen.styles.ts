import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: "62%" },
  endpointText: { color: colors.textDim, fontSize: fontSize.small },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing(2) },
  routeName: { flexShrink: 1, color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, fontWeight: "700" },
  routeDist: { marginLeft: "auto", color: colors.textDim, fontSize: fontSize.small, fontVariant: ["tabular-nums"] },
  routeTime: { color: colors.text, fontSize: fontSize.title, fontWeight: "700", fontVariant: ["tabular-nums"] },
  scoreBadge: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), alignSelf: "flex-start",
    backgroundColor: colors.primaryTint, borderRadius: radius.full, paddingHorizontal: spacing(3),
    paddingVertical: 6
  },
  scoreBadgeLabel: { color: colors.textSoft, fontSize: fontSize.small },
  scoreBadgeValue: { color: colors.primary, fontSize: fontSize.label, fontWeight: "700" },
});
