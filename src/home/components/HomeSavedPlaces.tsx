import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { SavedPlace } from "../../place/types/place";
import { createStyles } from "./HomeSavedPlaces.styles";
import { useStyles } from "../../common/lib/theme";

interface Props {
  savedPlaces: SavedPlace[];
  onSelect: (savedPlace: SavedPlace) => void;
}

export function HomeSavedPlaces({ savedPlaces, onSelect }: Props) {
  const styles = useStyles(createStyles);
  if (savedPlaces.length === 0) {
    return null;
  }

  const savedPlaceButtons: ReactElement[] = [];
  for (const savedPlace of savedPlaces) {
    savedPlaceButtons.push(
      <Pressable
        key={savedPlace.id}
        onPress={() => onSelect(savedPlace)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.savedPlaceButton, pressed && styles.pressed]}
      >
        <Text style={styles.savedPlaceIcon}>{savedPlace.icon}</Text>
        <Text style={styles.savedPlaceLabel}>{savedPlace.label}</Text>
      </Pressable>,
    );
  }

  return <View style={styles.savedPlaces}>{savedPlaceButtons}</View>;
}
