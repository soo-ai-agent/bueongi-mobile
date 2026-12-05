import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    savedPlaces: {
      flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(2),
      marginHorizontal: spacing(4)
    },
    savedPlaceButton: {
      flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14,
      paddingVertical: spacing(2), backgroundColor: "rgba(30,41,59,0.95)", borderWidth: 1,
      borderColor: colors.panelSoft, borderRadius: radius.full
    },
    savedPlaceIcon: { fontSize: 14 },
    savedPlaceLabel: {
      color: colors.text, fontSize: 14, fontWeight: "600"
    },
    pressed: { opacity: 0.85 },
  });
}
