import { spacing } from "../../common/lib/theme";
import type { ReactElement } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { mapHeaderStyles, mapSheetStyles } from "../components/MapChrome.styles";
import { RouteSafetySpotSummary } from "../components/RouteSafetySpotSummary";
import { styles } from "./RouteDetailScreen.styles";
import { ROUTE_DETAIL_MAP_LEVEL, RouteDetailLabel } from "../enums/routeDetail";
import { RouteScoreLabel, scorePointsOf } from "../enums/routeScore";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useMarkerCard } from "../hooks/useMarkerCard";
import type { MarkerCard } from "../hooks/useMarkerCard";
import { useRouteDetail } from "../hooks/useRouteDetail";
import type { RouteDetail } from "../hooks/useRouteDetail";

import type { RootStackParamList } from "../../common/types/navigationTypes";

type Props = NativeStackScreenProps<RootStackParamList, "RouteDetail">;

export function RouteDetailScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();
  const { option, origin, endpoints, mapMarkers, hasScore, safetySpotSummary }: RouteDetail = useRouteDetail(
    route.params,
  );
  const startNavigation = (): void => navigation.navigate("Navigation", route.params);

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={origin}
        level={ROUTE_DETAIL_MAP_LEVEL}
        markers={mapMarkers}
        path={option.path}
        markerCardTopInset={insets.top + spacing(3)}
        onMarkerCardHeightChange={markerCard.changeHeight}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />

      <SafeAreaView pointerEvents="box-none" style={mapHeaderStyles.safe} edges={["top"]}>
        {markerCard.isOpen ? null : (
          <View style={[mapHeaderStyles.card, mapHeaderStyles.backOnlyCard]}>
            <MapBackButton onPress={navigation.goBack} />
          </View>
        )}
      </SafeAreaView>

      <View pointerEvents="box-none" style={mapSheetStyles.dock}>
        <SafeAreaView style={[mapSheetStyles.sheet, styles.sheet]} edges={["bottom"]} onLayout={measureSheet}>
          <View style={mapSheetStyles.handle} />
          <ScrollView contentContainerStyle={mapSheetStyles.content} showsVerticalScrollIndicator={false}>
            <View>
              <Text style={styles.endpointText} numberOfLines={1}>{endpoints}</Text>
              <View style={styles.titleRow}>
                <Text style={styles.routeName} numberOfLines={1}>{option.name}</Text>
                <Text style={styles.routeDist}>{option.dist}</Text>
                <Text style={styles.routeTime}>{option.time}</Text>
              </View>
            </View>

            {hasScore ? (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeLabel}>{RouteScoreLabel.TITLE}</Text>
                <Text style={styles.scoreBadgeValue}>{scorePointsOf(option.score)}</Text>
              </View>
            ) : null}

            <RouteSafetySpotSummary
              counts={safetySpotSummary.counts}
              totalText={safetySpotSummary.totalText}
              notes={safetySpotSummary.notes}
              overlapText={safetySpotSummary.overlapText}
              sourceText={safetySpotSummary.sourceText}
            />

            <Button label={RouteDetailLabel.START} onPress={startNavigation} />
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}
