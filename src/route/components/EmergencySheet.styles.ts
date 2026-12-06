import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing } from "../../common/lib/theme";

const row = {
  borderRadius: radius.md, padding: spacing(4), flexDirection: "row", alignItems: "center", gap: spacing(4),
} as const;
const rowIcon = {
  width: 48, height: 48, borderRadius: radius.full, alignItems: "center", justifyContent: "center",
} as const;

export const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim, justifyContent: "flex-end" },
  backdropTouch: StyleSheet.absoluteFillObject,
  sheet: {
    backgroundColor: colors.sheet, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing(5), paddingTop: spacing(3), gap: spacing(4)
  },
  handle: {
    alignSelf: "center", width: 40, height: 4, borderRadius: radius.full, backgroundColor: colors.panelSoft
  },
  title: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, fontWeight: "700" },
  callButton: { ...row, backgroundColor: colors.danger },
  callIcon: { ...rowIcon, backgroundColor: colors.onColorTint },
  rowBody: { flex: 1, minWidth: 0 },
  callTitle: { color: colors.white, fontSize: fontSize.heading, fontWeight: "800" },
  callDesc: { color: colors.white, fontSize: fontSize.small, fontWeight: "500", marginTop: 2 },
  guardianButton: { ...row, backgroundColor: colors.panelInner },
  guardianIcon: { ...rowIcon, backgroundColor: colors.panel },
  guardianTitle: { color: colors.text, fontSize: fontSize.button, fontWeight: "700" },
  guardianDesc: { color: colors.textDim, fontSize: fontSize.small, fontWeight: "500", marginTop: 2 },
  pressed: { opacity: PRESSED_OPACITY },
});
