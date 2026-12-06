import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import type { MapMarkerType } from "../../common/enums/map";
import { colors } from "../../common/lib/theme";
import { SPOT_ICON_SIZE, SPOT_LOOKS, styles, type SpotLook } from "./SafetySpotBadge.styles";

interface Props {
  type: MapMarkerType;
  count: number;
}

export function SafetySpotBadge({ type, count }: Props): ReactElement {
  const look: SpotLook = SPOT_LOOKS[type];

  return (
    <View style={styles.badge}>
      <View style={look.circle}>
        <Icon name={look.icon} size={SPOT_ICON_SIZE} color={colors.primaryDeep} />
      </View>
      <Text style={count > 0 ? styles.count : styles.countEmpty}>{count}</Text>
    </View>
  );
}
