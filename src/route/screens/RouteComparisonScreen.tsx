import type { ReactElement } from "react";
import { spacing } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteComparisonSheet } from "../components/RouteComparisonSheet";
import { ctaStyles } from "../components/RouteCta.styles";
import { styles } from "./RouteComparisonScreen.styles";
import { useRouteComparison } from "../hooks/useRouteComparison";
import type { RouteComparison } from "../hooks/useRouteComparison";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { ROUTE_COMPARISON_MAP_LEVEL, RouteComparisonLabel } from "../enums/routeComparison";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props): ReactElement {
  const {
    insets, markerCard, isDestinationSelected, endpoints, sheet, requestOrigin, routeCards, reload,
    selectPreviewType, previewPath, mapCenter, sheetHeight, measureSheet, mapMarkers, selectRoute,
    searchDestination, changeDestination, pickOrigin
  }: RouteComparison = useRouteComparison(
    route.params,
    (selected) => navigation.navigate("RouteDetail", selected),
    (params) => navigation.navigate("PlaceSearch", params),
  );

  if (!isDestinationSelected) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={searchDestination}
            accessibilityRole="button"
            style={({ pressed }: PressableStateCallbackType) => [ctaStyles.cta, pressed && styles.pressed]}
          >
            <Text style={ctaStyles.ctaText}>{RouteComparisonLabel.SEARCH_DESTINATION}</Text>
          </Pressable>
        }
      />
    );
  }

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={mapCenter}
        level={ROUTE_COMPARISON_MAP_LEVEL}
        markers={mapMarkers}
        path={previewPath}
        markerCardTopInset={insets.top + spacing(3)}
        onMarkerCardHeightChange={markerCard.changeHeight}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        {!markerCard.isOpen && (
          <View style={styles.header}>
            <MapBackButton onPress={navigation.goBack} />
            <Pressable onPress={changeDestination} accessibilityRole="button" style={styles.endpointPill}>
              <Text style={styles.endpointText} numberOfLines={1}>{endpoints}</Text>
              <Text style={styles.endpointEdit}>{RouteComparisonLabel.CHANGE}</Text>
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
          <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
            <RouteComparisonSheet
              sheet={sheet}
              routeCards={routeCards}
              requestOrigin={requestOrigin}
              pickOrigin={pickOrigin}
              reload={reload}
              selectPreviewType={selectPreviewType}
              selectRoute={selectRoute}
            />
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
