import { useMemo } from "react";
import type { ReactElement } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BASIC_MAP } from "../../map/enums/basicMap";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteComparisonSheet } from "../components/RouteComparisonSheet";
import { mapHeaderStyles, mapSheetStyles } from "../components/MapChrome.styles";
import { MARKER_CARD_GAP, MAP_HEADER_BOTTOM, styles } from "./RouteComparisonScreen.styles";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSelectedDestination } from "../../place/hooks/useSelectedDestination";
import { getDestinationSelection } from "../../common/lib/destinationSelection";
import type { SelectedDestination } from "../../place/hooks/useSelectedDestination";
import { useOriginRequest } from "../hooks/useOriginRequest";
import type { OriginRequest } from "../hooks/useOriginRequest";
import { useComparisonNavigation } from "../hooks/useComparisonNavigation";
import type { RouteComparisonNavigation } from "../hooks/useComparisonNavigation";
import { useRouteSearchBasis } from "../hooks/useRouteSearchBasis";
import type { RouteSearchBasisControl } from "../hooks/useRouteSearchBasis";
import { useRoutePreview } from "../hooks/useRoutePreview";
import type { RoutePreview } from "../hooks/useRoutePreview";
import { useSafeRoutes } from "../hooks/useSafeRoutes";
import type { SafeRoutes } from "../hooks/useSafeRoutes";
import {
  getAlternativeRoutes, canRequestRouteTo, getComparisonOriginText, getDestinationName, getRouteCards, getRouteSheet,
  getSelectedRouteLabel
} from "../services/routeComparison";
import type { MapAlternativeRoute } from "../../map/types/map";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation, DestinationSelection } from "../../common/types/types";
import { ROUTE_COMPARISON_MAP_LEVEL, RouteComparisonLabel } from "../enums/routeComparison";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, saveSheetHeight }: SheetInset = useSheetInset();
  const userLocation: UserLocation = useUserLocation();
  const paramDestination: DestinationSelection = useMemo<DestinationSelection>(
    (): DestinationSelection => getDestinationSelection(route.params.destination),
    [route.params.destination],
  );
  const { destination, saveRecent, clearSelected }: SelectedDestination = useSelectedDestination(paramDestination);
  const { originState, requestOrigin }: OriginRequest = useOriginRequest(route.params.origin);
  const { searchRequest, searchByMainRoad }: RouteSearchBasisControl = useRouteSearchBasis();
  const canRequestRoute: boolean = canRequestRouteTo(destination);
  const { routeOptions, isRoutesLoading, routesError, canRetry }: SafeRoutes = useSafeRoutes(
    originState,
    destination,
    canRequestRoute,
    searchRequest,
  );
  const { previewRoute, selectPreviewType, previewPath, mapCenter, mapMarkers }: RoutePreview = useRoutePreview(
    routeOptions,
    destination,
    originState,
    userLocation,
  );
  const alternativeRoutes: MapAlternativeRoute[] = useMemo<MapAlternativeRoute[]>(
    (): MapAlternativeRoute[] => getAlternativeRoutes(routeOptions, previewRoute),
    [routeOptions, previewRoute],
  );
  const comparisonNavigation: RouteComparisonNavigation =
    useComparisonNavigation({ originState, destination, saveRecent, clearSelected });

  if (!destination.isSelected) {
    return (
      <MissingDestination
        action={
          <Button {...BASIC_BUTTON}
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
        {...BASIC_MAP}
        center={mapCenter}
        level={ROUTE_COMPARISON_MAP_LEVEL}
        markers={mapMarkers}
        path={previewPath}
        alternativeRoutes={alternativeRoutes}
        selectedRouteLabel={getSelectedRouteLabel(previewRoute)}
        markerCardTopInset={insets.top + MAP_HEADER_BOTTOM}
        markerCardBottomInset={sheetHeight + MARKER_CARD_GAP}
        onRouteToMarker={comparisonNavigation.findRouteToPlace}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={mapHeaderStyles.safe} edges={["top"]}>
        <View style={mapHeaderStyles.card}>
          <MapBackButton onPress={navigation.goBack} />
          <View style={mapHeaderStyles.body}>
            <Text style={mapHeaderStyles.caption} numberOfLines={1}>{getComparisonOriginText(originState)}</Text>
            <Text style={mapHeaderStyles.title} numberOfLines={1}>{getDestinationName(destination)}</Text>
          </View>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={mapSheetStyles.dock}>
        <SafeAreaView style={[mapSheetStyles.sheet, styles.sheet]} edges={["bottom"]} onLayout={saveSheetHeight}>
          <View style={mapSheetStyles.handle} />
          <ScrollView contentContainerStyle={mapSheetStyles.content} showsVerticalScrollIndicator={false}>
            <RouteComparisonSheet
              sheet={getRouteSheet(originState, isRoutesLoading, routeOptions, routesError, canRetry)}
              routeCards={getRouteCards(routeOptions, previewRoute)}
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
