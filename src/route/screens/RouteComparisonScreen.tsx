import { useMemo } from "react";
import type { ReactElement } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteComparisonSheet } from "../components/RouteComparisonSheet";
import { mapHeaderStyles, mapSheetStyles } from "../components/MapChrome.styles";
import { MARKER_CARD_GAP, MAP_HEADER_BOTTOM, styles } from "./RouteComparisonScreen.styles";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSelectedDestination } from "../../place/hooks/useSelectedDestination";
import { destinationSelectionOf } from "../../place/lib/destinationSelection";
import type { DestinationSelection } from "../../place/types/place";
import type { SelectedDestination } from "../../place/hooks/useSelectedDestination";
import { useOriginRequest } from "../hooks/useOriginRequest";
import type { OriginRequest } from "../hooks/useOriginRequest";
import { useRouteComparisonNavigation } from "../hooks/useRouteComparisonNavigation";
import type { RouteComparisonNavigation } from "../hooks/useRouteComparisonNavigation";
import { useRouteSearchBasis } from "../hooks/useRouteSearchBasis";
import type { RouteSearchBasisControl } from "../hooks/useRouteSearchBasis";
import { useRoutePreview } from "../hooks/useRoutePreview";
import type { RoutePreview } from "../hooks/useRoutePreview";
import { useSafeRoutes } from "../hooks/useSafeRoutes";
import type { SafeRoutes } from "../hooks/useSafeRoutes";
import {
  alternativeRoutesOf, canRequestRouteTo, comparisonOriginTextOf, destinationNameOf, routeCardsOf, routeSheetOf,
  selectedRouteLabelOf
} from "../services/routeComparison";
import type { MapAlternativeRoute } from "../../map/types/map";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation } from "../../common/types/types";
import { ROUTE_COMPARISON_MAP_LEVEL, RouteComparisonLabel } from "../enums/routeComparison";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
  const userLocation: UserLocation = useUserLocation();
  const paramDestination: DestinationSelection = useMemo<DestinationSelection>(
    (): DestinationSelection => destinationSelectionOf(route.params.destination),
    [route.params.destination],
  );
  const { destination, commitRecent, clearSelected }: SelectedDestination = useSelectedDestination(paramDestination);
  const { originState, requestOrigin }: OriginRequest = useOriginRequest(route.params.origin);
  const { searchRequest, searchByMainRoad }: RouteSearchBasisControl = useRouteSearchBasis();
  const { routeOptions, isRoutesLoading, routesError, canRetry }: SafeRoutes = useSafeRoutes(
    originState,
    destination,
    canRequestRouteTo(destination),
    searchRequest,
  );
  const { previewRoute, selectPreviewType, previewPath, mapCenter, mapMarkers }: RoutePreview = useRoutePreview(
    routeOptions,
    destination,
    originState,
    userLocation,
  );
  const alternativeRoutes: MapAlternativeRoute[] = useMemo<MapAlternativeRoute[]>(
    (): MapAlternativeRoute[] => alternativeRoutesOf(routeOptions, previewRoute),
    [routeOptions, previewRoute],
  );
  const comparisonNavigation: RouteComparisonNavigation =
    useRouteComparisonNavigation({ originState, destination, commitRecent, clearSelected });

  if (!destination.isSelected) {
    return (
      <MissingDestination
        action={
          <Button
            label={RouteComparisonLabel.SEARCH_DESTINATION}
            onPress={(): void => void comparisonNavigation.searchDestination()}
          />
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
        alternativeRoutes={alternativeRoutes}
        selectedRouteLabel={selectedRouteLabelOf(previewRoute)}
        markerCardTopInset={insets.top + MAP_HEADER_BOTTOM}
        markerCardBottomInset={sheetHeight + MARKER_CARD_GAP}
        onRouteToMarker={comparisonNavigation.routeToPlace}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={mapHeaderStyles.safe} edges={["top"]}>
        <View style={mapHeaderStyles.card}>
          <MapBackButton onPress={navigation.goBack} />
          <View style={mapHeaderStyles.body}>
            <Text style={mapHeaderStyles.caption} numberOfLines={1}>{comparisonOriginTextOf(originState)}</Text>
            <Text style={mapHeaderStyles.title} numberOfLines={1}>{destinationNameOf(destination)}</Text>
          </View>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={mapSheetStyles.dock}>
        <SafeAreaView style={[mapSheetStyles.sheet, styles.sheet]} edges={["bottom"]} onLayout={measureSheet}>
          <View style={mapSheetStyles.handle} />
          <ScrollView contentContainerStyle={mapSheetStyles.content} showsVerticalScrollIndicator={false}>
            <RouteComparisonSheet
              sheet={routeSheetOf(originState, isRoutesLoading, routeOptions, routesError, canRetry)}
              routeCards={routeCardsOf(routeOptions, previewRoute)}
              previewRoute={previewRoute}
              requestOrigin={requestOrigin}
              pickOrigin={comparisonNavigation.pickOrigin}
              changeDestination={comparisonNavigation.changeDestination}
              searchByMainRoad={searchByMainRoad}
              selectPreviewType={selectPreviewType}
              startRoute={comparisonNavigation.startRoute}
            />
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}
