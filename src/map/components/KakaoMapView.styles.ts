import { StyleSheet, type StyleProp, type ViewStyle, type PressableStateCallbackType } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, getSpacing } from "../../common/lib/theme";
import type { PressStyle } from "../../common/types/button";

export const CONTROL_ICON_SIZE: number = 22;
const CONTROL_SIZE: number = 48;
const CONTROL_RADIUS: number = 14;

export const styles = StyleSheet.create({
  container: { overflow: "hidden", backgroundColor: colors.mapBase },
  web: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.mapBase },
  noKey: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: getSpacing(2),
    backgroundColor: colors.mapBase,
    padding: getSpacing(5),
  },
  noKeyText: { color: colors.text, fontSize: fontSize.body, ...font.semibold, textAlign: "center" },
  noKeyHint: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, textAlign: "center" },
  controls: { position: "absolute", right: getSpacing(4), gap: getSpacing(3), alignItems: "flex-end" },
  zoomGroup: {
    width: CONTROL_SIZE,
    borderRadius: CONTROL_RADIUS,
    overflow: "hidden",
    backgroundColor: colors.backgroundRaised,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  zoomButton: { height: CONTROL_SIZE, alignItems: "center", justifyContent: "center" },
  zoomDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  controlButton: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    borderRadius: CONTROL_RADIUS,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.backgroundRaised,
    borderWidth: 1.5,
    borderColor: colors.backgroundRaised,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  controlButtonActive: { borderColor: colors.primary },
  controlButtonPressed: { opacity: PRESSED_OPACITY },

  needleWrap: { alignItems: "center" },
  needleNorth: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 11,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: colors.lightRed,
  },
  needleSouth: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 11,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: colors.text,
  },
});

export function getControlsStyle(bottomInset: number): StyleProp<ViewStyle> {
  return [styles.controls, { bottom: bottomInset }];
}

export function getNeedleWrapStyle(deviceDirection: number): StyleProp<ViewStyle> {
  return [styles.needleWrap, { transform: [{ rotate: `${deviceDirection}deg` }] }];
}

export function getNoKeyStyle(style: StyleProp<ViewStyle>): StyleProp<ViewStyle> {
  return [styles.noKey, style];
}

export function getContainerStyle(style: StyleProp<ViewStyle>): StyleProp<ViewStyle> {
  return [styles.container, style];
}

export function getZoomButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.zoomButton, getStyleWhen(pressed, styles.controlButtonPressed)];
}

export function makeControlButtonStyle(isActive: boolean): PressStyle {
  function getControlButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
    return [
      styles.controlButton,
      getStyleWhen(isActive, styles.controlButtonActive),
      getStyleWhen(pressed, styles.controlButtonPressed),
    ];
  }

  return getControlButtonStyle;
}
