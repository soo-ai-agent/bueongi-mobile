import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import type { NativeDestination } from "../../common/types/types";
import { getNameHighlight, type NameHighlight } from "../lib/nameHighlight";
import { RESULT_ICON_SIZE, styles } from "./PlaceResultRow.styles";

interface Props {
  place: NativeDestination;
  distance: string;
  keyword: string;
  onPress: () => void;
}

const RESULT_ICON: ReactElement = (
  <View style={styles.resultIcon}>
    <Icon name={IconName.PIN} size={RESULT_ICON_SIZE} color={colors.primary} />
  </View>
);

export function PlaceResultRow({ place, distance, keyword, onPress }: Props): ReactElement {
  const { before, match, after }: NameHighlight = getNameHighlight(place.name, keyword);
  const hasAddress: boolean = place.address.length > 0;
  const hasDistance: boolean = distance.length > 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      activeOpacity={PRESSED_OPACITY}
      style={styles.resultRow}
    >
      {RESULT_ICON}
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>
          {before}
          <Text style={styles.resultNameMatch}>{match}</Text>
          {after}
        </Text>
        {hasAddress ? <Text style={styles.resultAddress}>{place.address}</Text> : <></>}
      </View>
      {hasDistance ? <Text style={styles.resultDistance}>{distance}</Text> : <></>}
    </TouchableOpacity>
  );
}
