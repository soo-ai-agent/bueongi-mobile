import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { type RouteMarker, type SafetyItemName } from "../../common/types/types";
import { createStyles } from "./RouteSafetySpotSummary.styles";
import { useStyles } from "../../common/lib/theme";
import { MapMarkerType } from "../../common/enums/map";
import { countSafetySpots, totalSafetySpots, type SafetySpotCount } from "../lib/safetySpotCounts";
import { buildUnscoredItemsNotice } from "../lib/unscoredItemsNotice";

interface Props {
  markers: RouteMarker[];
  overlapPercent: number;
  sourceOrigin: string;
  sourceBasedOn: string;
  unscoredItems: SafetyItemName[];
}

export function RouteSafetySpotSummary({
  markers,
  overlapPercent,
  sourceOrigin,
  sourceBasedOn,
  unscoredItems,
}: Props) {
  const styles = useStyles(createStyles);
  const counts: SafetySpotCount[] = countSafetySpots(markers);
  const safehouse: SafetySpotCount | undefined =
    counts.find((spot) => spot.type === MapMarkerType.SAFEHOUSE);
  const unscoredNotice: string = buildUnscoredItemsNotice(unscoredItems);

  const countCells: ReactElement[] = [];
  for (const safetySpot of counts) {
    countCells.push(
      <View key={safetySpot.type} style={styles.cell}>
        <Text style={styles.count}>{safetySpot.count}</Text>
        <Text style={styles.label}>{safetySpot.label}</Text>
      </View>,
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>경로 주변 안심 시설</Text>
        <Text style={styles.total}>총 {totalSafetySpots(counts)}개</Text>
      </View>
      <View style={styles.grid}>{countCells}</View>
      {safehouse !== undefined && safehouse.count > 0 && (
        <Text style={styles.note}>
          ⓘ 여성안심지킴이집은 지정된 거점일 뿐 영업시간 정보가 없어요. 방문 전 운영 여부를 확인해
          주세요.
        </Text>
      )}
      {unscoredNotice !== "" && <Text style={styles.note}>ⓘ {unscoredNotice}</Text>}
      {overlapPercent > 0 && (
        <Text style={styles.overlap}>
          이 경로의 {overlapPercent}%가 지자체 안심귀갓길과 겹쳐요.
        </Text>
      )}
      {sourceOrigin !== "" && (
        <Text style={styles.source}>
          {sourceOrigin}
          {sourceBasedOn ? ` · 기준 ${sourceBasedOn}` : ""}
        </Text>
      )}
    </View>
  );
}
