import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const CROSSHAIR_ICON_SIZE: number = 32;
export const DESTINATION_ICON_SIZE: number = 24;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  crosshairWrap: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  crosshair: { opacity: 0.5, marginBottom: 48 },
  destCard: {
    flexDirection: "row", alignItems: "center", gap: spacing(3), backgroundColor: colors.panelInner,
    padding: spacing(4), borderRadius: radius.md
  },
  destIcon: {
    width: 48, height: 48, backgroundColor: colors.panel, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center"
  },
  destBody: { flex: 1 },
  destName: { color: colors.text, fontSize: fontSize.button, fontWeight: "700" },
  destAddress: { color: colors.textDim, fontSize: fontSize.small, marginTop: 2 },
});
