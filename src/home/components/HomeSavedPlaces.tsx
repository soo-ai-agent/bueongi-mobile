import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View, type Insets, type PressableStateCallbackType } from "react-native";
import type { SavedPlace } from "../../place/types/place";
import { styles } from "./HomeSavedPlaces.styles";

interface Props {
  savedPlaces: SavedPlace[];
  onSelect: (savedPlace: SavedPlace) => void;
}

const CHIP_HIT_SLOP: Insets = { top: 6, bottom: 6 };

export function HomeSavedPlaces({ savedPlaces, onSelect }: Props): ReactElement | null {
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
        accessibilityLabel={savedPlace.label}
        hitSlop={CHIP_HIT_SLOP}
        style={({ pressed }: PressableStateCallbackType) => [styles.savedPlaceButton, pressed ? styles.pressed : null]}
      >
        <View style={styles.savedPlaceIconWrap}>
          <Text style={styles.savedPlaceIcon}>{savedPlace.icon}</Text>
        </View>
        <Text style={styles.savedPlaceLabel}>{savedPlace.label}</Text>
      </Pressable>,
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.savedPlaces}
      contentContainerStyle={styles.savedPlacesContent}
    >
      {savedPlaceButtons}
    </ScrollView>
  );
}
