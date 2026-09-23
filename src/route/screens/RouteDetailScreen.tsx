import { useMemo } from "react";
import { spacing } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import type { MapMarker } from "../../common/types/map";
import { MapBackButton } from "../../common/components/map/MapBackButton";
import { RouteSafetySpotSummary } from "../components/RouteSafetySpotSummary";
import { styles } from "./RouteDetailScreen.styles";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { useMapPoiCard, type MapPoiCard } from "../../common/hooks/useMapPoiCard";

import { type RouteMapPoi } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { MapMarkerType } from "../../common/enums/map";
function poiToMapMarker(poi: RouteMapPoi): MapMarker {
  return {
    lat: poi.lat, lng: poi.lng, type: poi.type, name: poi.name, purpose: poi.purpose,
    cameraCount: poi.cameraCount, address: poi.address, phone: poi.phone
  };
}

type Props = NativeStackScreenProps<RootStackParamList, "RouteDetail">;

export function RouteDetailScreen({ navigation, route }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet } = useSheetInset();
  const poiCard: MapPoiCard = useMapPoiCard();
  const { route: option, origin, destination } = route.params;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const fromRoute = option.markers.map(poiToMapMarker);
    if (fromRoute.length > 0) {
      return fromRoute;
    }
    return [
      { lat: origin.lat, lng: origin.lng, type: MapMarkerType.START },
      { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
    ];
  }, [option.markers, origin, destination]);

  const provenance = option.provenance;
  const overlapPercent: number =
    option.breakdown && option.breakdown.safePathOverlap > 0
      ? Math.round(option.breakdown.safePathOverlap * 100)
      : 0;

  const startNavigation = () => {
    navigation.navigate("Navigation", { route: option, origin, destination });
  };

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={origin}
        level={3}
        markers={mapMarkers}
        path={option.path}
        poiCardTopInset={insets.top + spacing(3)}
        onPoiCardHeightChange={poiCard.changeHeight}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />

      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        {!poiCard.open && (
          <View style={styles.header}>
            <MapBackButton onPress={navigation.goBack} />
            <Pressable
              onPress={navigation.goBack}
              accessibilityRole="button"
              accessibilityLabel="경로 목록으로"
              style={({ pressed }) => [styles.listButton, pressed && styles.pressed]}
            >
              <Text style={styles.listButtonText}>≡ 경로 목록</Text>
            </Pressable>
          </View>
        )}
      </SafeAreaView>

      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View
          style={[styles.sheet, { paddingBottom: spacing(4) + insets.bottom }]}
          onLayout={measureSheet}
        >
          <View style={styles.handle} />
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.endpointText} numberOfLines={1}>
              현재 위치 → {destination.name}
            </Text>

            <View style={styles.titleRow}>
              <Text style={styles.routeName}>{option.name}</Text>
              <Text style={styles.routeMeta}>
                <Text style={styles.routeTime}>{option.time}</Text> · {option.dist}
              </Text>
            </View>

            {option.score > 0 && (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeLabel}>안전 점수</Text>
                <Text style={styles.scoreBadgeValue}>{option.score}점</Text>
              </View>
            )}

            <RouteSafetySpotSummary
              markers={option.markers}
              overlapPercent={overlapPercent}
              provenanceOrigin={provenance?.origin ?? ""}
              provenanceBasedOn={provenance?.basedOn ?? ""}
              unscoredAxes={option.breakdown?.unscoredAxes ?? []}
            />

            <Pressable
              onPress={startNavigation}
              accessibilityRole="button"
              style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
            >
              <Text style={styles.startButtonText}>안심귀가 시작</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
