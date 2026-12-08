import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { styleWhen } from "../../common/lib/styleWhen";
import { colors } from "../../common/lib/theme";
import type { NativeDestination } from "../../common/types/types";
import { nameHighlightOf, type NameHighlight } from "../lib/nameHighlight";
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

function rowStyleOf({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.resultRow, styleWhen(pressed, styles.resultRowPressed)];
}

export function PlaceResultRow({ place, distance, keyword, onPress }: Props): ReactElement {
  const { before, match, after }: NameHighlight = nameHighlightOf(place.name, keyword);
  const hasAddress: boolean = place.address.length > 0;
  const hasDistance: boolean = distance.length > 0;

  const addressText = (): ReactElement | null => {
    if (!hasAddress) {
      return null;
    }
    return <Text style={styles.resultAddress}>{place.address}</Text>;
  };

  const distanceText = (): ReactElement | null => {
    if (!hasDistance) {
      return null;
    }
    return <Text style={styles.resultDistance}>{distance}</Text>;
  };

  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={rowStyleOf}>
      {RESULT_ICON}
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>
          {before}
          <Text style={styles.resultNameMatch}>{match}</Text>
          {after}
        </Text>
        {addressText()}
      </View>
      {distanceText()}
    </Pressable>
  );
}
