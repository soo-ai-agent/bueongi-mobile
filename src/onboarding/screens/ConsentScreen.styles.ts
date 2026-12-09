import { StyleSheet } from "react-native";
import { colors, font, fontSize, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(2),
    paddingBottom: getSpacing(6),
    gap: getSpacing(5),
  },
  backWrap: { marginLeft: -10, alignSelf: "flex-start" },
  backSpacer: { height: TOUCH_TARGET },
  content: { gap: getSpacing(5) },
  header: { gap: getSpacing(2) },
  title: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  items: { paddingHorizontal: getSpacing(1) },
});
