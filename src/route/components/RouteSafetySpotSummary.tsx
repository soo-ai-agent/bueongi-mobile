import { Text, View } from "react-native";
import { type RouteMapPoi } from "../../common/types/types";
import { styles } from "./RouteSafetySpotSummary.styles";
import { MapMarkerType } from "../../common/enums/map";
import { countSafetySpots, totalSafetySpots, type SafetySpotCount } from "../lib/safetySpotCounts";
import { buildUnscoredAxesNotice } from "../lib/unscoredAxesNotice";
import type { SafetyAxisName } from "../../common/types/types";

interface Props {
  markers: RouteMapPoi[];
  overlapPercent: number;
  provenanceOrigin: string;
  provenanceBasedOn: string;
  unscoredAxes: SafetyAxisName[];
}

export function RouteSafetySpotSummary({
  markers,
  overlapPercent,
  provenanceOrigin,
  provenanceBasedOn,
  unscoredAxes,
}: Props) {
  const counts: SafetySpotCount[] = countSafetySpots(markers);
  const safehouse = counts.find((spot) => spot.type === MapMarkerType.SAFEHOUSE);
  const unscoredNotice: string = buildUnscoredAxesNotice(unscoredAxes);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>경로 주변 안심 시설</Text>
        <Text style={styles.total}>총 {totalSafetySpots(counts)}개</Text>
      </View>
      <View style={styles.grid}>
        {counts.map((safetySpot) => (
          <View key={safetySpot.type} style={styles.cell}>
            <Text style={styles.count}>{safetySpot.count}</Text>
            <Text style={styles.label}>{safetySpot.label}</Text>
          </View>
        ))}
      </View>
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
      {provenanceOrigin && (
        <Text style={styles.provenance}>
          {provenanceOrigin}
          {provenanceBasedOn ? ` · 기준 ${provenanceBasedOn}` : ""}
        </Text>
      )}
    </View>
  );
}
