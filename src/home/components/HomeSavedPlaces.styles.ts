import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  savedPlaces: { flexGrow: 0 },
  savedPlacesContent: { gap: 6, paddingHorizontal: spacing(4) },
  savedPlaceButton: {
    height: 32, flexDirection: "row", alignItems: "center", gap: 6, paddingLeft: spacing(1), paddingRight: 10,
    backgroundColor: colors.bgElevated, borderRadius: radius.full
  },
  savedPlaceIconWrap: {
    width: 24, height: 24, borderRadius: radius.full, backgroundColor: colors.markerFill, borderWidth: 2,
    borderColor: colors.primary, alignItems: "center", justifyContent: "center"
  },
  savedPlaceIcon: { fontSize: fontSize.tiny },
  savedPlaceLabel: { color: colors.text, fontSize: fontSize.small, fontWeight: "600" },
  pressed: { opacity: PRESSED_OPACITY },
});
