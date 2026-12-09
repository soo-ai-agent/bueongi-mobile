import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const mapSheetStyles = StyleSheet.create({
  bottomBox: { ...StyleSheet.absoluteFillObject, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.extraLarge,
    borderTopRightRadius: radius.extraLarge,
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: -12 },
    elevation: 16,
  },
  content: { paddingHorizontal: getSpacing(5), paddingTop: 14, paddingBottom: getSpacing(6), gap: 14 },
  title: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, ...font.bold },
});
