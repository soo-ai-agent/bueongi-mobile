import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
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
});
