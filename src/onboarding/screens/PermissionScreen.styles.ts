import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

const HERO_CIRCLE_SIZE: number = 64;
const USE_CIRCLE_SIZE: number = 36;

export const HERO_ICON_SIZE: number = 30;
export const USE_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(10),
    paddingBottom: getSpacing(6),
    gap: getSpacing(6),
  },
  header: { gap: 14 },
  heroCircle: {
    width: HERO_CIRCLE_SIZE,
    height: HERO_CIRCLE_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: colors.text, fontSize: fontSize.large, lineHeight: 38, ...font.bold, letterSpacing: -0.5 },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.label, lineHeight: 24 },
  card: {
    gap: 14,
    paddingVertical: 18,
    paddingHorizontal: getSpacing(4),
    backgroundColor: colors.bgElevated,
    borderRadius: radius.large,
  },
  use: { flexDirection: "row", alignItems: "flex-start", gap: getSpacing(3) },
  useCircle: {
    width: USE_CIRCLE_SIZE,
    height: USE_CIRCLE_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  useTexts: { flex: 1 },
  useTitle: { color: colors.text, fontSize: fontSize.label, lineHeight: 24, ...font.semibold },
  useText: { color: colors.textDim, ...font.regular, fontSize: fontSize.note, lineHeight: 21 },
  useStrongText: { color: colors.primary, ...font.bold },
  footnote: {
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.small,
    lineHeight: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: getSpacing(3),
  },
  settingsHint: { color: colors.amberLight, ...font.regular, fontSize: fontSize.note, lineHeight: 21 },
  footer: { marginTop: "auto", gap: getSpacing(2) },
});
