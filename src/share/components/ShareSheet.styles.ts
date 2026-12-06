import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: "flex-end" },
  scrimTouch: StyleSheet.absoluteFillObject,
  intro: { gap: spacing(2), marginTop: spacing(1) },
  title: { color: colors.text, fontSize: fontSize.title, lineHeight: 30, fontWeight: "700" },
  description: { color: colors.textDim, fontSize: fontSize.body, lineHeight: 22 },
  points: { padding: spacing(4), gap: spacing(3), backgroundColor: colors.panelInner, borderRadius: radius.md },
  point: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  pointText: { flex: 1, color: colors.text, fontSize: fontSize.body, lineHeight: 22 },
  linkGroup: { gap: spacing(2) },
  linkLabel: { color: colors.textDim, fontSize: fontSize.small, fontWeight: "600" },
  linkField: {
    height: 56, justifyContent: "center", paddingHorizontal: spacing(4), backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md
  },
  linkText: { color: colors.textLight, fontSize: fontSize.label },
  actions: { gap: 10 },
  bottomInset: { backgroundColor: colors.sheet },
});
