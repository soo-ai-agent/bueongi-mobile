import { Pressable, Text, View } from "react-native";
import type { NativeDestination } from "../../common/types/types";
import { createStyles } from "./PlaceResultRow.styles";
import { useStyles } from "../../common/lib/theme";

export function PlaceResultRow({
  place,
  onPress,
}: {
  place: NativeDestination;
  onPress: () => void;
}) {
  const styles = useStyles(createStyles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.resultRow, pressed && styles.resultRowPressed]}
    >
      <View style={styles.resultIcon}>
        <Text style={styles.resultIconText}>📍</Text>
      </View>
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>{place.name}</Text>
        {place.address.length > 0 && <Text style={styles.resultAddress}>{place.address}</Text>}
      </View>
    </Pressable>
  );
}
