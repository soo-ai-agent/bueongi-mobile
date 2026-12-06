import { spacing } from "../../common/lib/theme";
import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { RouteSafetySpotSummary } from "../components/RouteSafetySpotSummary";
import { styles } from "./RouteDetailScreen.styles";
import { endpointsOf } from "../enums/routeComparison";
import { ROUTE_DETAIL_MAP_LEVEL, RouteDetailLabel } from "../enums/routeDetail";
import { RouteScoreLabel, scorePointsOf } from "../enums/routeScore";
import { useRouteDetail } from "../hooks/useRouteDetail";
import type { RouteDetail } from "../hooks/useRouteDetail";

import type { RootStackParamList } from "../../common/types/navigationTypes";

type Props = NativeStackScreenProps<RootStackParamList, "RouteDetail">;

export function RouteDetailScreen({ navigation, route }: Props): ReactElement {
  const {
    insets, sheetHeight, measureSheet, markerCard, option, origin, originName, destination, mapMarkers,
    hasScore, safetySpotSummary, startNavigation
  }: RouteDetail = useRouteDetail(route.params, (selected) => navigation.navigate("Navigation", selected));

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

      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        {!markerCard.isOpen && (
          <View style={styles.header}>
            <MapBackButton onPress={navigation.goBack} />
            <Pressable
              onPress={navigation.goBack}
              accessibilityRole="button"
              accessibilityLabel={RouteDetailLabel.ROUTE_LIST}
              style={({ pressed }: PressableStateCallbackType) => [styles.listButton, pressed && styles.pressed]}
            >
              <Text style={styles.listButtonText}>{RouteDetailLabel.ROUTE_LIST_BUTTON}</Text>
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
            <Text style={styles.endpointText} numberOfLines={1}>{endpointsOf(originName, destination.name)}</Text>

            <View style={styles.titleRow}>
              <Text style={styles.routeName}>{option.name}</Text>
              <Text style={styles.routeMeta}>
                <Text style={styles.routeTime}>{option.time}</Text> · {option.dist}
              </Text>
            </View>

            {hasScore && (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeLabel}>{RouteScoreLabel.TITLE}</Text>
                <Text style={styles.scoreBadgeValue}>{scorePointsOf(option.score)}</Text>
              </View>
            )}

            <RouteSafetySpotSummary
              counts={safetySpotSummary.counts}
              totalText={safetySpotSummary.totalText}
              notes={safetySpotSummary.notes}
              overlapText={safetySpotSummary.overlapText}
              sourceText={safetySpotSummary.sourceText}
            />

            <Pressable
              onPress={startNavigation}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.startButton, pressed && styles.pressed]}
            >
              <Text style={styles.startButtonText}>{RouteDetailLabel.START}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
