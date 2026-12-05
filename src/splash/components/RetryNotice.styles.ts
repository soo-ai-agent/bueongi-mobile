import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      marginTop: spacing(8), marginHorizontal: spacing(8), paddingVertical: spacing(4),
      paddingHorizontal: spacing(5), borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.panelSoft, backgroundColor: colors.bgElevated, alignItems: "center"
    },
    title: { color: colors.text, fontSize: 15, fontWeight: "800" },
    body: {
      marginTop: spacing(2), color: colors.textDim, fontSize: 13, lineHeight: 20,
      textAlign: "center"
    },
    retryButton: {
      marginTop: spacing(4), paddingVertical: spacing(2), paddingHorizontal: spacing(6),
      borderRadius: radius.md, backgroundColor: colors.primary
    },
    retryPressed: { opacity: 0.85 },
    retryText: { color: colors.primaryInk, fontSize: 14, fontWeight: "800" },
  });
}
