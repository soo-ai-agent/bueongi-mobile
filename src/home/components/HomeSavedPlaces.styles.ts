import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  savedPlaces: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(2),
    marginHorizontal: spacing(4)
  },
  savedPlaceButton: {
    flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14,
    paddingVertical: spacing(2), minHeight: 48, backgroundColor: colors.mapSurface, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: radius.full
  },
  savedPlaceIcon: { fontSize: fontSize.small },
  savedPlaceLabel: {
    color: colors.text, fontSize: fontSize.small, fontWeight: "600"
  },
  pressed: { opacity: 0.85 },
});
