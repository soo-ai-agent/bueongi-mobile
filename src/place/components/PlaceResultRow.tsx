import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchLabel } from "../enums/placeSearch";
import { styles } from "./PlaceResultRow.styles";

export function PlaceResultRow({ place, onPress }: { place: NativeDestination; onPress: () => void }): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }: PressableStateCallbackType) => [styles.resultRow, pressed && styles.resultRowPressed]}
    >
      <View style={styles.resultIcon}>
        <Text style={styles.resultIconText}>{PlaceSearchLabel.PLACE_ICON}</Text>
      </View>
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>{place.name}</Text>
        {place.address.length > 0 && <Text style={styles.resultAddress}>{place.address}</Text>}
      </View>
    </Pressable>
  );
}
