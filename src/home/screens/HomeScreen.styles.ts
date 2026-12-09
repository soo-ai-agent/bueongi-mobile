import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../../common/lib/theme";

export const SEARCH_ICON_SIZE: number = 22;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },

  mapFill: { position: "absolute", top: 0, left: 0, right: 0 },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0, gap: 10 },
  searchButton: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: getSpacing(4),
    marginHorizontal: getSpacing(4),
    paddingHorizontal: getSpacing(4),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  searchButtonText: { flex: 1, color: colors.textDim, ...font.regular, fontSize: fontSize.button },
  pressed: { opacity: PRESSED_OPACITY },
  bottomBox: { position: "absolute", left: 0, right: 0 },
});

export function getSearchButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.searchButton, getStyleWhen(pressed, styles.pressed)];
}

export function getMapStyle(bottom: number): StyleProp<ViewStyle> {
  return [styles.mapFill, { bottom }];
}

export function getBottomBoxStyle(bottom: number): StyleProp<ViewStyle> {
  return [styles.bottomBox, { bottom }];
}
