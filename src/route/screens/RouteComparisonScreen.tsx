import { useMemo } from "react";
import type { ReactElement } from "react";
import { spacing } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteComparisonSheet } from "../components/RouteComparisonSheet";
import { ctaStyles } from "../components/RouteCta.styles";
import { styles } from "./RouteComparisonScreen.styles";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSelectedDestination } from "../../place/hooks/useSelectedDestination";
import { destinationSelectionOf } from "../../place/lib/destinationSelection";
import type { DestinationSelection } from "../../place/types/place";
import type { SelectedDestination } from "../../place/hooks/useSelectedDestination";
import { useMarkerCard } from "../hooks/useMarkerCard";
import type { MarkerCard } from "../hooks/useMarkerCard";
import { useOriginRequest } from "../hooks/useOriginRequest";
import type { OriginRequest } from "../hooks/useOriginRequest";
import { useRouteComparisonNavigation } from "../hooks/useRouteComparisonNavigation";
import type { RouteComparisonNavigation } from "../hooks/useRouteComparisonNavigation";
import { useRoutePreview } from "../hooks/useRoutePreview";
import type { RoutePreview } from "../hooks/useRoutePreview";
import { useSafeRoutes } from "../hooks/useSafeRoutes";
import type { SafeRoutes } from "../hooks/useSafeRoutes";
import { canRequestRouteTo, comparisonEndpointsOf, routeCardsOf, routeSheetOf } from "../services/routeComparison";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation } from "../../common/types/types";
import { ROUTE_COMPARISON_MAP_LEVEL, RouteComparisonLabel } from "../enums/routeComparison";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const markerCard: MarkerCard = useMarkerCard();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
  const userLocation: UserLocation = useUserLocation();
  const paramDestination: DestinationSelection = useMemo<DestinationSelection>(
    (): DestinationSelection => destinationSelectionOf(route.params.destination),
    [route.params.destination],
  );
  const { destination, commitRecent, clearSelected }: SelectedDestination = useSelectedDestination(paramDestination);
  const { originState, requestOrigin }: OriginRequest = useOriginRequest(route.params.origin);
  const { routeOptions, isRoutesLoading, routesError, canRetry, reload }: SafeRoutes = useSafeRoutes(
    originState,
    destination,
    canRequestRouteTo(destination),
  );
  const { previewRoute, selectPreviewType, previewPath, mapCenter, mapMarkers }: RoutePreview = useRoutePreview(
    routeOptions,
    destination,
    originState,
    userLocation,
  );
  const { selectRoute, searchDestination, changeDestination, pickOrigin }: RouteComparisonNavigation =
    useRouteComparisonNavigation({ originState, destination, commitRecent, clearSelected });

  if (!destination.isSelected) {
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
              <Text style={styles.endpointText} numberOfLines={1}>
                {comparisonEndpointsOf(originState, destination)}
              </Text>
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
              sheet={routeSheetOf(originState, isRoutesLoading, routeOptions, routesError, canRetry)}
              routeCards={routeCardsOf(routeOptions, previewRoute)}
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
