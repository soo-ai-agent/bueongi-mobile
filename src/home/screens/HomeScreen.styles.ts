import { StyleSheet } from "react-native";
import { colors, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },

  mapFill: { ...StyleSheet.absoluteFillObject },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0 },
  topRow: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(4),
    paddingTop: spacing(2)
  },

  adSlot: {
    position: "absolute", left: 0, right: 0, bottom: 0
  },
});
