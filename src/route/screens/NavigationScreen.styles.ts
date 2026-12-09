import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";
import { BannerTone } from "../enums/navigation";

const card = {
  backgroundColor: colors.backgroundRaised,
  borderRadius: radius.large,
  shadowColor: colors.shadow,
  shadowOpacity: 0.5,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 8 },
  elevation: 8,
};
const bannerIcon = {
  width: TOUCH_TARGET,
  height: TOUCH_TARGET,
  borderRadius: radius.full,
  alignItems: "center",
  justifyContent: "center",
} as const;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  topSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  statusWrap: { paddingTop: getSpacing(4), gap: 10 },
  statusInset: { paddingHorizontal: getSpacing(4) },
  notices: { paddingHorizontal: getSpacing(4), paddingTop: 10, gap: 10 },
  exitButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.full,
    backgroundColor: colors.mapSurface,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  banner: { ...card, flexDirection: "row", alignItems: "center", gap: 14, padding: getSpacing(4) },
  dangerIcon: { ...bannerIcon, backgroundColor: colors.dangerGlass },
  warningIcon: { ...bannerIcon, backgroundColor: colors.orangeGlass },
  bannerText: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.body, lineHeight: 21, ...font.semibold },
  bottomSafe: { position: "absolute", left: 0, right: 0, bottom: 0 },
  watchingToast: {
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
    marginHorizontal: getSpacing(3),
    marginBottom: 10,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: getSpacing(1),
    backgroundColor: colors.panel,
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    borderRadius: radius.large,
    shadowColor: colors.shadow,
    shadowOpacity: 0.55,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  watchingOwl: { width: 48, height: 48 },
  watchingTexts: { flex: 1, minWidth: 0 },
  watchingTitle: { color: colors.primary, fontSize: fontSize.label, lineHeight: 22, ...font.bold },
  watchingDescription: { color: colors.textLight, ...font.regular, fontSize: fontSize.small },
  watchingClose: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: PRESSED_OPACITY },
});

export const BANNER_STYLES: Record<BannerTone, { iconWrap: ViewStyle; iconColor: string }> = {
  [BannerTone.DANGER]: { iconWrap: styles.dangerIcon, iconColor: colors.dangerText },
  [BannerTone.WARNING]: { iconWrap: styles.warningIcon, iconColor: colors.orangeLight },
};

export function getExitButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.exitButton, getStyleWhen(pressed, styles.pressed)];
}

export function getWatchingCloseStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.watchingClose, getStyleWhen(pressed, styles.pressed)];
}
