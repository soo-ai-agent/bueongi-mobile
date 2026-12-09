import {
  StyleSheet, type DimensionValue, type PressableStateCallbackType, type StyleProp, type TextStyle, type ViewStyle
} from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const BACK_ICON_SIZE: number = 22;
export const SEARCH_ICON_SIZE: number = 22;
export const ADDRESS_ICON_SIZE: number = 20;
export const PIN_ICON_SIZE: number = 18;
export const HOME_SETUP_MAP_LEVEL: number = 2;

const MAP_AREA_HEIGHT: DimensionValue = "71%";
const PIN_HEAD_SIZE: number = 40;
const PIN_TIP_OFFSET: number = PIN_HEAD_SIZE / 2 + PIN_HEAD_SIZE / Math.SQRT2;
const PIN_SHADOW_HEIGHT: number = 8;
const MAP_HINT_GAP: number = 48;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  mapArea: { position: "absolute", top: 0, left: 0, right: 0, height: MAP_AREA_HEIGHT },
  mapFill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  pinOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  pinBox: { alignSelf: "stretch", height: PIN_TIP_OFFSET * 2, alignItems: "center" },
  pinShadow: {
    position: "absolute",
    top: PIN_TIP_OFFSET - PIN_SHADOW_HEIGHT / 2,
    width: 24,
    height: PIN_SHADOW_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.mapShadow,
  },
  pinHead: {
    width: PIN_HEAD_SIZE,
    height: PIN_HEAD_SIZE,
    borderRadius: PIN_HEAD_SIZE / 2,
    borderBottomRightRadius: 0,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "45deg" }],
  },
  pinIcon: { transform: [{ rotate: "-45deg" }] },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0 },
  searchBar: {
    alignSelf: "stretch",
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(1),
    marginTop: getSpacing(4),
    marginHorizontal: getSpacing(4),
    paddingRight: getSpacing(3),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  backButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.small,
  },
  searchButton: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(2),
  },
  searchText: { flex: 1, minWidth: 0, color: colors.textDim, fontSize: fontSize.button, ...font.medium },
  searchTextFilled: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.button, ...font.medium },
  mapHint: {
    position: "absolute",
    top: -MAP_HINT_GAP,
    paddingVertical: 6,
    paddingHorizontal: getSpacing(3),
    borderRadius: radius.full,
    backgroundColor: colors.markerFill,
    color: colors.background,
    fontSize: fontSize.small,
    ...font.bold,
    overflow: "hidden",
  },
  pressed: { opacity: PRESSED_OPACITY },
  keyboardBox: { flex: 1, justifyContent: "flex-end" },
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

export function getBackButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.backButton, getStyleWhen(pressed, styles.pressed)];
}

export function getSearchButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.searchButton, getStyleWhen(pressed, styles.pressed)];
}

export function getSearchTextStyle(isPicked: boolean): TextStyle {
  if (isPicked) {
    return styles.searchTextFilled;
  }
  return styles.searchText;
}
