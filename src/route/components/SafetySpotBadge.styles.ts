import { StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import { IconName } from "../../common/enums/icon";
import { MapMarkerType } from "../../common/enums/map";
import { colors, fontSize, radius } from "../../common/lib/theme";

export const SPOT_ICON_SIZE: number = 11;

const circle: ViewStyle = {
  width: 20, height: 20, borderRadius: radius.full, borderWidth: 2, backgroundColor: colors.markerFill,
  alignItems: "center", justifyContent: "center"
};

const count: TextStyle = { fontSize: fontSize.small, fontWeight: "700", fontVariant: ["tabular-nums"] };

export const styles = StyleSheet.create({
  badge: { flexDirection: "row", alignItems: "center", gap: 3 },
  count: { ...count, color: colors.textSoft },
  countEmpty: { ...count, color: colors.textMuted },
  green: { ...circle, borderColor: colors.success },
  red: { ...circle, borderColor: colors.rose },
  blue: { ...circle, borderColor: colors.blue },
  blueDeep: { ...circle, borderColor: colors.blueDeep },
  purple: { ...circle, borderColor: colors.purple },
  amberLight: { ...circle, borderColor: colors.amberLight },
  amber: { ...circle, borderColor: colors.amber },
  neutral: { ...circle, borderColor: colors.outline },
});

export interface SpotLook {
  icon: IconName;
  circle: ViewStyle;
}

export const SPOT_LOOKS: Record<MapMarkerType, SpotLook> = {
  [MapMarkerType.CCTV]: { icon: IconName.CCTV, circle: styles.green },
  [MapMarkerType.BELL]: { icon: IconName.BELL, circle: styles.red },
  [MapMarkerType.STORE]: { icon: IconName.STORE, circle: styles.blue },
  [MapMarkerType.POLICE]: { icon: IconName.POLICE, circle: styles.blueDeep },
  [MapMarkerType.SAFEHOUSE]: { icon: IconName.SAFEHOUSE, circle: styles.purple },
  [MapMarkerType.LAMP]: { icon: IconName.LAMP, circle: styles.amberLight },
  [MapMarkerType.SECURITY_LAMP]: { icon: IconName.SECURITY_LAMP, circle: styles.amber },
  [MapMarkerType.START]: { icon: IconName.PIN, circle: styles.neutral },
  [MapMarkerType.END]: { icon: IconName.PIN, circle: styles.neutral },
  [MapMarkerType.CURRENT_LOCATION]: { icon: IconName.CURRENT_LOCATION, circle: styles.neutral },
};
