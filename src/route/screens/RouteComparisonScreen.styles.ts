import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  endpoints: { flex: 1, minHeight: TOUCH_TARGET, flexDirection: "row", alignItems: "center", gap: spacing(2) },
  endpointEdit: { color: colors.primary, fontSize: fontSize.small, fontWeight: "700" },
  sheet: { maxHeight: "62%" },
  pressed: { opacity: PRESSED_OPACITY },
});
