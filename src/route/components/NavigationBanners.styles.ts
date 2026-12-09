import { StyleSheet, type ViewStyle } from "react-native";
import { colors, font, fontSize, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";
import { BannerTone } from "../enums/navigation";

export const BANNER_ICON_SIZE: number = 22;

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
  banner: { ...card, flexDirection: "row", alignItems: "center", gap: 14, padding: getSpacing(4) },
  dangerIcon: { ...bannerIcon, backgroundColor: colors.dangerGlass },
  warningIcon: { ...bannerIcon, backgroundColor: colors.orangeGlass },
  bannerText: { flex: 1, minWidth: 0, color: colors.text, fontSize: fontSize.body, lineHeight: 21, ...font.semibold },
});

export const BANNER_STYLES: Record<BannerTone, { iconWrap: ViewStyle; iconColor: string }> = {
  [BannerTone.DANGER]: { iconWrap: styles.dangerIcon, iconColor: colors.dangerText },
  [BannerTone.WARNING]: { iconWrap: styles.warningIcon, iconColor: colors.orangeLight },
};
