import { StyleSheet } from "react-native";
import { colors, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  topSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  statusWrap: { paddingTop: getSpacing(4), paddingHorizontal: getSpacing(4), gap: 10 },
  bottomSafe: { position: "absolute", left: 0, right: 0, bottom: 0 },
});
