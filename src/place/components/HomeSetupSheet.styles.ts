import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const ADDRESS_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  sheet: {
    paddingTop: getSpacing(5),
    paddingHorizontal: getSpacing(5),
    paddingBottom: getSpacing(6),
    gap: 14,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.extraLarge,
    borderTopRightRadius: radius.extraLarge,
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: -12 },
    elevation: 16,
  },
  title: { color: colors.text, fontSize: fontSize.subtitle, lineHeight: 27, ...font.bold },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
    paddingVertical: getSpacing(3),
    paddingHorizontal: 14,
    backgroundColor: colors.panelInner,
    borderRadius: radius.medium,
  },
  addressIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  addressBody: { flex: 1, minWidth: 0 },
  address: { color: colors.text, fontSize: fontSize.label, ...font.semibold },
  addressHint: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  detailField: { gap: 6 },
  detailLabel: { color: colors.textDim, fontSize: fontSize.small, ...font.semibold },
  detailInput: {
    height: 52,
    paddingHorizontal: getSpacing(4),
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.background,
    color: colors.text,
    ...font.regular,
    fontSize: fontSize.label,
  },
});
