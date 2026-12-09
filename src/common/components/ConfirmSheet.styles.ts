import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../lib/theme";

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    alignItems: "center",
    justifyContent: "center",
    padding: getSpacing(5),
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.sheet,
    borderRadius: radius.extraLarge,
    padding: getSpacing(6),
    gap: getSpacing(5),
    shadowColor: colors.shadow,
    shadowOpacity: 0.6,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 16 },
    elevation: 24,
  },
  texts: { gap: getSpacing(2) },
  title: { color: colors.text, fontSize: fontSize.title, lineHeight: 30, ...font.bold },
  body: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  actions: { gap: 10 },
});
