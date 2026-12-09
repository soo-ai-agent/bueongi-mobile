import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const mapHeaderStyles = StyleSheet.create({
  safe: { position: "absolute", top: 0, left: 0, right: 0 },
  card: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(1),
    marginHorizontal: getSpacing(4),
    marginTop: getSpacing(4),
    paddingLeft: 6,
    paddingRight: getSpacing(4),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  body: { flex: 1, minWidth: 0 },
  caption: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 17 },
  title: { color: colors.text, fontSize: fontSize.label, lineHeight: 21, ...font.semibold },
});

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
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.panelSoft,
    marginTop: getSpacing(3),
  },
  content: { paddingHorizontal: getSpacing(5), paddingTop: 14, paddingBottom: getSpacing(6), gap: 14 },
  title: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, ...font.bold },
});
