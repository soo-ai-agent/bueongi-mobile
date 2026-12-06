import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { RouteDetailLabel } from "../enums/routeDetail";
import type { SafetySpotSummary } from "../types/safetySpotSummary";
import { SafetySpotBadge } from "./SafetySpotBadge";
import { NOTE_ICON_SIZE, styles } from "./RouteSafetySpotSummary.styles";

const NOTE_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTE_ICON_SIZE} color={colors.amberLight} />;

export function RouteSafetySpotSummary({
  counts, totalText, notes, overlapText, sourceText
}: SafetySpotSummary): ReactElement {
  const countCells: ReactElement[] = [];
  for (const safetySpot of counts) {
    countCells.push(
      <View key={safetySpot.type} style={styles.cell}>
        <SafetySpotBadge type={safetySpot.type} count={safetySpot.count} />
        <Text style={styles.label} numberOfLines={1}>{safetySpot.label}</Text>
      </View>,
    );
  }

  const noteRows: ReactElement[] = [];
  for (const note of notes) {
    noteRows.push(
      <View key={note} style={styles.note}>
        {NOTE_ICON}
        <Text style={styles.noteText}>{note}</Text>
      </View>,
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{RouteDetailLabel.SPOTS_TITLE}</Text>
        <Text style={styles.total}>{totalText}</Text>
      </View>
      <View style={styles.grid}>{countCells}</View>
      {noteRows}
      {overlapText === "" ? null : <Text style={styles.overlap}>{overlapText}</Text>}
      {sourceText === "" ? null : <Text style={styles.source}>{sourceText}</Text>}
    </View>
  );
}
