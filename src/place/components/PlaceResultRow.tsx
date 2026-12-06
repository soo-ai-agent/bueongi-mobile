import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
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

export function PlaceResultRow({ place, distance, keyword, onPress }: Props): ReactElement {
  const { before, match, after }: NameHighlight = nameHighlightOf(place.name, keyword);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }: PressableStateCallbackType) => [styles.resultRow, pressed ? styles.resultRowPressed : null]}
    >
      {RESULT_ICON}
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>
          {before}
          <Text style={styles.resultNameMatch}>{match}</Text>
          {after}
        </Text>
        {place.address.length > 0 ? <Text style={styles.resultAddress}>{place.address}</Text> : null}
      </View>
      {distance.length > 0 ? <Text style={styles.resultDistance}>{distance}</Text> : null}
    </Pressable>
  );
}
