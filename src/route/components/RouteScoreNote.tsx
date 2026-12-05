import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { RouteScoreMessages } from "../enums/routeScore";
import { useExpanded } from "../hooks/useExpanded";
import type { Expanded } from "../hooks/useExpanded";
import { styles } from "./RouteScoreNote.styles";

const RULES: RouteScoreMessages[] = [
  RouteScoreMessages.DENSITY,
  RouteScoreMessages.SATURATION,
  RouteScoreMessages.DETOUR_BUDGET,
  RouteScoreMessages.MERGE,
];

export function RouteScoreNote(): ReactElement {
  const note: Expanded = useExpanded();

  const ruleBullets: ReactElement[] = [];
  for (const rule of RULES) {
    ruleBullets.push(
      <View key={rule} style={styles.bullet}>
        <Text style={styles.bulletDot}>·</Text>
        <Text style={styles.bulletText}>{rule}</Text>
      </View>,
    );
  }

  return (
    <Pressable
      onPress={note.toggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: note.isExpanded }}
      accessibilityLabel={RouteScoreMessages.TOGGLE_OPEN}
      style={({ pressed }: PressableStateCallbackType) => [styles.note, pressed && styles.pressed]}
    >
      <View style={styles.toggleRow}>
        <Text style={styles.toggleText}>
          {note.isExpanded ? RouteScoreMessages.TOGGLE_CLOSE : RouteScoreMessages.TOGGLE_OPEN}
        </Text>
        <Text style={styles.toggleChevron}>{note.isExpanded ? "▲" : "▼"}</Text>
      </View>
      {note.isExpanded && <View style={styles.bullets}>{ruleBullets}</View>}
    </Pressable>
  );
}
