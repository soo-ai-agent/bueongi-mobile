import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { RouteDetailLabel } from "../enums/routeDetail";
import type { SafetySpotSummary } from "../types/safetySpotSummary";
import { styles } from "./RouteSafetySpotSummary.styles";

export function RouteSafetySpotSummary({
  counts, totalText, notes, overlapText, sourceText
}: SafetySpotSummary): ReactElement {
  const countCells: ReactElement[] = [];
  for (const safetySpot of counts) {
    countCells.push(
      <View key={safetySpot.type} style={styles.cell}>
        <Text style={styles.count}>{safetySpot.count}</Text>
        <Text style={styles.label}>{safetySpot.label}</Text>
      </View>,
    );
  }

  const noteTexts: ReactElement[] = [];
  for (const note of notes) {
    noteTexts.push(<Text key={note} style={styles.note}>{note}</Text>);
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{RouteDetailLabel.SPOTS_TITLE}</Text>
        <Text style={styles.total}>{totalText}</Text>
      </View>
      <View style={styles.grid}>{countCells}</View>
      {noteTexts}
      {overlapText !== "" && <Text style={styles.overlap}>{overlapText}</Text>}
      {sourceText !== "" && <Text style={styles.source}>{sourceText}</Text>}
    </View>
  );
}
