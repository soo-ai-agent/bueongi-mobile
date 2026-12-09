import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const PIN_ICON_SIZE: number = 18;

const PIN_HEAD_SIZE: number = 40;
const PIN_TIP_OFFSET: number = PIN_HEAD_SIZE / 2 + PIN_HEAD_SIZE / Math.SQRT2;
const PIN_SHADOW_HEIGHT: number = 8;
const MAP_HINT_GAP: number = 48;

export const styles = StyleSheet.create({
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
});
