import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { RouteScoreLabel, RouteScoreMessages } from "../enums/routeScore";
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
        <Text style={styles.bulletDot}>{RouteScoreLabel.BULLET}</Text>
        <Text style={styles.bulletText}>{rule}</Text>
      </View>,
    );
  }

  const toggleLabel: RouteScoreMessages = note.isExpanded
    ? RouteScoreMessages.TOGGLE_CLOSE
    : RouteScoreMessages.TOGGLE_OPEN;

  return (
    <Pressable
      onPress={note.toggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: note.isExpanded }}
      accessibilityLabel={toggleLabel}
      style={({ pressed }: PressableStateCallbackType) => [styles.note, pressed && styles.pressed]}
    >
      <View style={styles.toggleRow}>
        <Text style={styles.toggleText}>{toggleLabel}</Text>
        <Text style={styles.toggleChevron}>
          {note.isExpanded ? RouteScoreLabel.CHEVRON_CLOSE : RouteScoreLabel.CHEVRON_OPEN}
        </Text>
      </View>
      {note.isExpanded && <View style={styles.bullets}>{ruleBullets}</View>}
    </Pressable>
  );
}
