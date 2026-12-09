import { StyleSheet } from "react-native";
import { colors, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  topSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  statusWrap: { paddingTop: getSpacing(4), gap: 10 },
  statusInset: { paddingHorizontal: getSpacing(4) },
  notices: { paddingHorizontal: getSpacing(4), paddingTop: 10, gap: 10 },
  exitButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.full,
    backgroundColor: colors.mapSurface,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  bottomSafe: { position: "absolute", left: 0, right: 0, bottom: 0 },
});
