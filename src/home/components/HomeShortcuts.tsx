import { Pressable, Text, View } from "react-native";
import { type SavedPlaceSlot } from "../../common/types/types";
import { styles } from "./HomeShortcuts.styles";

export function savedPlaceShortcuts(slots: SavedPlaceSlot[]): SavedPlaceSlot[] {
  return slots.filter((slot) => slot.place.name !== "");
}

export function HomeShortcuts({
  shortcuts,
  onSelect,
}: {
  shortcuts: SavedPlaceSlot[];
  onSelect: (shortcut: SavedPlaceSlot) => void;
}) {
  if (shortcuts.length === 0) {
    return null;
  }

  return (
    <View style={styles.shortcuts}>
      {shortcuts.map((shortcut) => (
        <Pressable
          key={shortcut.id}
          onPress={() => onSelect(shortcut)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.shortcutButton, pressed && styles.pressed]}
        >
          <Text style={styles.shortcutIcon}>{shortcut.icon}</Text>
          <Text style={styles.shortcutLabel}>{shortcut.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
