import { useMemo } from "react";
import type { ReactElement } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BackButton } from "../../common/components/BackButton";
import { Button } from "../../common/components/Button";
import { BackIconSize } from "../../common/enums/backButton";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BASIC_MAP } from "../../map/enums/basicMap";
import { MissingDestination } from "../components/MissingDestination";
import { RouteCompareSheet } from "../components/RouteCompareSheet";
import { mapHeaderStyles, mapSheetStyles } from "../components/MapChrome.styles";
import { MARKER_CARD_GAP, MAP_HEADER_BOTTOM, SHEET_STYLE, styles } from "./RouteCompareScreen.styles";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { usePickedDestination } from "../../place/hooks/usePickedDestination";
import { getDestinationPick } from "../../common/lib/destinationPick";
import type { PickedDestination } from "../../place/hooks/usePickedDestination";
import { useOriginRequest } from "../hooks/useOriginRequest";
import type { OriginRequest } from "../hooks/useOriginRequest";
import { useCompareNavigation } from "../hooks/useCompareNavigation";
import type { RouteCompareNavigation } from "../hooks/useCompareNavigation";
import { useRouteSearchWay } from "../hooks/useRouteSearchWay";
import type { RouteSearchWayControl } from "../hooks/useRouteSearchWay";
import { useRoutePreview } from "../hooks/useRoutePreview";
import type { RoutePreview } from "../hooks/useRoutePreview";
import { useSafeRoutes } from "../hooks/useSafeRoutes";
import type { SafeRoutes } from "../hooks/useSafeRoutes";
import { getOtherRoutes, canRequestRouteTo, getCompareOriginText, getDestinationName, getRouteCards, getRouteSheet, getPickedRouteLabel } from "../services/routeCompare";
import type { MapOtherRoute } from "../../map/types/map";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation, DestinationPick } from "../../common/types/types";
import { ROUTE_COMPARE_MAP_LEVEL, RouteCompareLabel } from "../enums/routeCompare";

type Props = NativeStackScreenProps<RootStackParamList, "RouteCompare">;

export function RouteCompareScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, saveSheetHeight }: SheetInset = useSheetInset();
  const userLocation: UserLocation = useUserLocation();
  const paramDestination: DestinationPick = useMemo<DestinationPick>(
    (): DestinationPick => getDestinationPick(route.params.destination),
    [route.params.destination],
  );
  const { destination, saveRecent, clearPicked }: PickedDestination = usePickedDestination(paramDestination);
  const { originState, loadOrigin }: OriginRequest = useOriginRequest(route.params.origin);
  const { searchRequest, findByMainRoad }: RouteSearchWayControl = useRouteSearchWay();
  const canRequestRoute: boolean = canRequestRouteTo(destination);
  const { routeOptions, isRoutesLoading, routesError, canRetry }: SafeRoutes = useSafeRoutes(
    originState,
    destination,
    canRequestRoute,
    searchRequest,
  );
  const { previewRoute, pickPreviewType, previewPath, mapCenter, mapMarkers }: RoutePreview = useRoutePreview(
    routeOptions,
    destination,
    originState,
    userLocation,
  );
  const otherRoutes: MapOtherRoute[] = useMemo<MapOtherRoute[]>(
    (): MapOtherRoute[] => getOtherRoutes(routeOptions, previewRoute),
    [routeOptions, previewRoute],
  );
  const compareNavigation: RouteCompareNavigation =
    useCompareNavigation({ originState, destination, saveRecent, clearPicked });

  if (!destination.isPicked) {
    return (
      <MissingDestination
        action={
          <Button {...BASIC_BUTTON}
            label={RouteCompareLabel.SEARCH_DESTINATION}
            onPress={(): void => void compareNavigation.openDestinationSearch()}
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
        level={ROUTE_COMPARE_MAP_LEVEL}
        markers={mapMarkers}
        path={previewPath}
        otherRoutes={otherRoutes}
        pickedRouteLabel={getPickedRouteLabel(previewRoute)}
        markerCardTopInset={insets.top + MAP_HEADER_BOTTOM}
        markerCardBottomInset={sheetHeight + MARKER_CARD_GAP}
        onRouteToMarker={compareNavigation.findRouteToPlace}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={mapHeaderStyles.safe} edges={["top"]}>
        <View style={mapHeaderStyles.card}>
          <BackButton onPress={navigation.goBack} iconSize={BackIconSize.ON_MAP} />
          <View style={mapHeaderStyles.body}>
            <Text style={mapHeaderStyles.caption} numberOfLines={1}>{getCompareOriginText(originState)}</Text>
            <Text style={mapHeaderStyles.title} numberOfLines={1}>{getDestinationName(destination)}</Text>
          </View>
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={mapSheetStyles.bottomBox}>
        <SafeAreaView style={SHEET_STYLE} edges={["bottom"]} onLayout={saveSheetHeight}>
          <View style={mapSheetStyles.handle} />
          <ScrollView contentContainerStyle={mapSheetStyles.content} showsVerticalScrollIndicator={false}>
            <RouteCompareSheet
              sheet={getRouteSheet(originState, isRoutesLoading, routeOptions, routesError, canRetry)}
              routeCards={getRouteCards(routeOptions, previewRoute)}
              previewRoute={previewRoute}
              loadOrigin={loadOrigin}
              pickOrigin={compareNavigation.pickOrigin}
              openDestinationChange={compareNavigation.openDestinationChange}
              findByMainRoad={findByMainRoad}
              pickPreviewType={pickPreviewType}
              startRoute={compareNavigation.startRoute}
            />
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}
