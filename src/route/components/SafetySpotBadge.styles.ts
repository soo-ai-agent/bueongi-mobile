import { StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import { IconName } from "../../common/enums/icon";
import { MapMarkerType } from "../../common/enums/map";
import { colors, font, fontSize, radius } from "../../common/lib/theme";

export const SPOT_ICON_SIZE: number = 11;

const circle: ViewStyle = {
  width: 20,
  height: 20,
  borderRadius: radius.full,
  borderWidth: 2,
  backgroundColor: colors.markerFill,
  alignItems: "center",
  justifyContent: "center",
};

const circleNoData: ViewStyle = { ...circle, borderStyle: "dashed", opacity: 0.55 };

const count: TextStyle = { fontSize: fontSize.small, ...font.bold, fontVariant: ["tabular-nums"] };

export const styles = StyleSheet.create({
  badge: { flexDirection: "row", alignItems: "center", gap: 3 },
  count: { ...count, color: colors.textSoft },
  countEmpty: { ...count, color: colors.textWeak },
  green: { ...circle, borderColor: colors.success },
  greenNoData: { ...circleNoData, borderColor: colors.success },
  red: { ...circle, borderColor: colors.lightRed },
  redNoData: { ...circleNoData, borderColor: colors.lightRed },
  blue: { ...circle, borderColor: colors.blue },
  blueNoData: { ...circleNoData, borderColor: colors.blue },
  blueDark: { ...circle, borderColor: colors.blueDark },
  blueDarkNoData: { ...circleNoData, borderColor: colors.blueDark },
  purple: { ...circle, borderColor: colors.purple },
  purpleNoData: { ...circleNoData, borderColor: colors.purple },
  orangeLight: { ...circle, borderColor: colors.orangeLight },
  orangeLightNoData: { ...circleNoData, borderColor: colors.orangeLight },
  orange: { ...circle, borderColor: colors.orange },
  orangeNoData: { ...circleNoData, borderColor: colors.orange },
  plain: { ...circle, borderColor: colors.outline },
});

export interface SpotLook {
  icon: IconName;
  circle: ViewStyle;
  circleNoData: ViewStyle;
}

export const SPOT_LOOKS: Record<MapMarkerType, SpotLook> = {
  [MapMarkerType.CCTV]: { icon: IconName.CCTV, circle: styles.green, circleNoData: styles.greenNoData },
  [MapMarkerType.BELL]: { icon: IconName.BELL, circle: styles.red, circleNoData: styles.redNoData },
  [MapMarkerType.STORE]: { icon: IconName.STORE, circle: styles.blue, circleNoData: styles.blueNoData },
  [MapMarkerType.POLICE]: { icon: IconName.POLICE, circle: styles.blueDark, circleNoData: styles.blueDarkNoData },
  [MapMarkerType.SAFEHOUSE]: { icon: IconName.HOME, circle: styles.purple, circleNoData: styles.purpleNoData },
  [MapMarkerType.LAMP]: { icon: IconName.LAMP, circle: styles.orangeLight, circleNoData: styles.orangeLightNoData },
  [MapMarkerType.SECURITY_LAMP]: { icon: IconName.LAMP, circle: styles.orange, circleNoData: styles.orangeNoData },
  [MapMarkerType.START]: { icon: IconName.PIN, circle: styles.plain, circleNoData: styles.plain },
  [MapMarkerType.END]: { icon: IconName.PIN, circle: styles.plain, circleNoData: styles.plain },
  [MapMarkerType.CURRENT_LOCATION]: {
    icon: IconName.CURRENT_LOCATION,
    circle: styles.plain,
    circleNoData: styles.plain,
  },
};

export function getCircleStyle(look: SpotLook, hasData: boolean): ViewStyle {
  if (hasData) {
    return look.circle;
  }
  return look.circleNoData;
}

export function getCountStyle(hasSpots: boolean): TextStyle {
  if (hasSpots) {
    return styles.count;
  }
  return styles.countEmpty;
}
