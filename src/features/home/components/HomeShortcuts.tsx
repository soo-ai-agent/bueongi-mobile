import { Pressable, Text, View } from "react-native";
import { SAVED_PLACE_KEYS, type SavedPlaces } from "../../../shared/lib/appData";
import { SAVED_PLACE_META } from "../../place/lib/savedPlaceMeta";
import { type SavedPlace } from "../../../shared/types/types";
import { styles } from "./HomeShortcuts.styles";
import { SavedPlaceKey } from "../../place/enums/place";

export interface SavedPlaceShortcut {
  key: SavedPlaceKey;
  place: SavedPlace;
}

export function savedPlaceShortcuts(savedPlaces: SavedPlaces): SavedPlaceShortcut[] {
  return SAVED_PLACE_KEYS.filter((key) => savedPlaces[key].name).map((key) => ({
    key,
    place: savedPlaces[key],
  }));
}

export function HomeShortcuts({
  shortcuts,
  onSelect,
}: {
  shortcuts: SavedPlaceShortcut[];
  onSelect: (shortcut: SavedPlaceShortcut) => void;
}) {
  if (shortcuts.length === 0) {
    return null;
  }

  return (
    <View style={styles.shortcuts}>
      {shortcuts.map((shortcut) => (
        <Pressable
          key={shortcut.key}
          onPress={() => onSelect(shortcut)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.shortcutButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.shortcutIcon}>
            {SAVED_PLACE_META[shortcut.key].icon}
          </Text>
          <Text style={styles.shortcutLabel}>
            {SAVED_PLACE_META[shortcut.key].label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
