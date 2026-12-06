import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { RouteScoreLabel, RouteScoreMessages } from "../enums/routeScore";
import { useExpanded } from "../hooks/useExpanded";
import type { Expanded } from "../hooks/useExpanded";
import { NOTE_ICON_SIZE, styles } from "./RouteScoreNote.styles";

const RULES: RouteScoreMessages[] = [
  RouteScoreMessages.DENSITY,
  RouteScoreMessages.SATURATION,
  RouteScoreMessages.DETOUR_BUDGET,
  RouteScoreMessages.MERGE,
];

const COLLAPSED_STATE: AccessibilityState = { expanded: false };
const EXPANDED_STATE: AccessibilityState = { expanded: true };

const INFO_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTE_ICON_SIZE} color={colors.amberLight} />;
const OPEN_ICON: ReactElement = <Icon name={IconName.DOWN} size={NOTE_ICON_SIZE} color={colors.textDim} />;
const CLOSE_ICON: ReactElement = <Icon name={IconName.UP} size={NOTE_ICON_SIZE} color={colors.textDim} />;

const RULE_BULLETS: ReactElement[] = RULES.map((rule: RouteScoreMessages): ReactElement => (
  <View key={rule} style={styles.bullet}>
    <Text style={styles.bulletDot}>{RouteScoreLabel.BULLET}</Text>
    <Text style={styles.bulletText}>{rule}</Text>
  </View>
));

export function RouteScoreNote(): ReactElement {
  const note: Expanded = useExpanded();

  const toggleLabel: RouteScoreMessages = note.isExpanded
    ? RouteScoreMessages.TOGGLE_CLOSE
    : RouteScoreMessages.TOGGLE_OPEN;

  return (
    <Pressable
      onPress={note.toggle}
      accessibilityRole="button"
      accessibilityState={note.isExpanded ? EXPANDED_STATE : COLLAPSED_STATE}
      accessibilityLabel={toggleLabel}
      style={({ pressed }: PressableStateCallbackType) => [styles.note, pressed ? styles.pressed : null]}
    >
      <View style={styles.toggleRow}>
        {INFO_ICON}
        <Text style={styles.toggleText}>{toggleLabel}</Text>
        {note.isExpanded ? CLOSE_ICON : OPEN_ICON}
      </View>
      {note.isExpanded ? <View style={styles.bullets}>{RULE_BULLETS}</View> : null}
    </Pressable>
  );
}
