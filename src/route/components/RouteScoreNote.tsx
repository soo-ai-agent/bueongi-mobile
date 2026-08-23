import { Pressable, Text, View } from "react-native";
import { RouteScoreMessages } from "../enums/routeScore";
import { useExpanded, type Expanded } from "../../common/hooks/useExpanded";
import { styles } from "./RouteScoreNote.styles";

const RULES: RouteScoreMessages[] = [
  RouteScoreMessages.DENSITY,
  RouteScoreMessages.SATURATION,
  RouteScoreMessages.DETOUR_BUDGET,
  RouteScoreMessages.MERGE,
];

/**
 * 안심 점수가 어떻게 나온 값인지 밝히는 보조 안내. 한 줄만 늘 보이고 자세한 규칙은 접어 둔다 —
 * 상시 노출하면 경로 카드보다 설명이 커진다.
 */
export function RouteScoreNote({ summary }: { summary: string }) {
  const note: Expanded = useExpanded();

  return (
    <View style={styles.note}>
      {/* 빈 문자열이면 한 줄 요약 없이 접힌 설명만 둔다(경로 선택 화면). */}
      {summary !== "" && <Text style={styles.summary}>{summary}</Text>}
      <Pressable
        onPress={note.toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: note.expanded }}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text style={styles.toggleText}>
          {note.expanded ? RouteScoreMessages.TOGGLE_CLOSE : RouteScoreMessages.TOGGLE_OPEN}
        </Text>
      </Pressable>
      {note.expanded && (
        <View style={styles.bullets}>
          {RULES.map((rule) => (
            <View key={rule} style={styles.bullet}>
              <Text style={styles.bulletDot}>·</Text>
              <Text style={styles.bulletText}>{rule}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
