import { useMemo } from "react";
import type { ReactElement } from "react";
import { spacing } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button } from "../../common/components/Button";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteComparisonSheet } from "../components/RouteComparisonSheet";
import { mapHeaderStyles, mapSheetStyles } from "../components/MapChrome.styles";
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
import {
  canRequestRouteTo, comparisonOriginTextOf, destinationNameOf, routeCardsOf, routeSheetOf
} from "../services/routeComparison";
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
          <Button label={RouteComparisonLabel.SEARCH_DESTINATION} onPress={(): void => void searchDestination()} />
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
      <SafeAreaView pointerEvents="box-none" style={mapHeaderStyles.safe} edges={["top"]}>
        {markerCard.isOpen ? null : (
          <View style={mapHeaderStyles.card}>
            <MapBackButton onPress={navigation.goBack} />
            <Pressable
              onPress={changeDestination}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.endpoints, pressed ? styles.pressed : null]}
            >
              <View style={mapHeaderStyles.body}>
                <Text style={mapHeaderStyles.caption} numberOfLines={1}>{comparisonOriginTextOf(originState)}</Text>
                <Text style={mapHeaderStyles.title} numberOfLines={1}>{destinationNameOf(destination)}</Text>
              </View>
              <Text style={styles.endpointEdit}>{RouteComparisonLabel.CHANGE}</Text>
            </Pressable>
          </View>
        )}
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
              pickOrigin={pickOrigin}
              changeDestination={changeDestination}
              reload={reload}
              selectPreviewType={selectPreviewType}
              selectRoute={selectRoute}
            />
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}
