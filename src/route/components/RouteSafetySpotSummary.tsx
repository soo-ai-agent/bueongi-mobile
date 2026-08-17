import { Text, View } from "react-native";
import { type RouteMapPoi } from "../../common/types/types";
import { styles } from "./RouteSafetySpotSummary.styles";
import { MapMarkerType } from "../../common/enums/map";

const FACILITIES: { type: MapMarkerType; label: string }[] = [
  { type: MapMarkerType.CCTV, label: "CCTV" },
  { type: MapMarkerType.BELL, label: "비상벨" },
  { type: MapMarkerType.SAFEHOUSE, label: "안심집" },
  { type: MapMarkerType.POLICE, label: "지구대" },
  { type: MapMarkerType.LAMP, label: "가로등" },
  { type: MapMarkerType.SECURITY_LAMP, label: "보안등" },
  { type: MapMarkerType.PEDESTRIAN_SIGNAL, label: "보행신호등" },
];

interface Props {
  markers: RouteMapPoi[];
  overlapPercent: number;
  provenanceOrigin: string;
  provenanceBasedOn: string;
}

function countMarkers(markers: RouteMapPoi[], type: MapMarkerType): number {
  return markers.filter((marker) => marker.type === type).length;
}

export function RouteSafetySpotSummary({
  markers,
  overlapPercent,
  provenanceOrigin,
  provenanceBasedOn,
}: Props) {
  const total = FACILITIES.reduce(
    (sum, safetySpot) => sum + countMarkers(markers, safetySpot.type),
    0,
  );
  const safehouseCount = countMarkers(markers, MapMarkerType.SAFEHOUSE);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>경로 주변 안심 시설</Text>
        <Text style={styles.total}>총 {total}개</Text>
      </View>
      <View style={styles.grid}>
        {FACILITIES.map((safetySpot) => (
          <View key={safetySpot.type} style={styles.cell}>
            <Text style={styles.count}>{countMarkers(markers, safetySpot.type)}</Text>
            <Text style={styles.label}>{safetySpot.label}</Text>
          </View>
        ))}
      </View>
      {safehouseCount > 0 && (
        <Text style={styles.note}>
          ⓘ 여성안심지킴이집은 지정된 거점일 뿐 영업시간 정보가 없어요. 방문 전 운영 여부를 확인해
          주세요.
        </Text>
      )}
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
