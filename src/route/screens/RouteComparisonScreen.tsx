import type { ReactElement } from "react";
import { colors, spacing } from "../../common/lib/theme";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteOptionCard } from "../components/RouteOptionCard";
import { styles } from "./RouteComparisonScreen.styles";
import { useRouteComparison } from "../hooks/useRouteComparison";
import type { RouteComparison } from "../hooks/useRouteComparison";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { NativeDestination } from "../../common/types/types";
import { UserLocationStatus } from "../../common/enums/location";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import { OriginStatus } from "../enums/origin";
import { RouteScoreNote } from "../components/RouteScoreNote";
import { useMarkerCard } from "../hooks/useMarkerCard";
import type { MarkerCard } from "../hooks/useMarkerCard";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const markerCard: MarkerCard = useMarkerCard();
  const {
    destination: destinationSelection, originState, originLabel, originToCarry, requestOrigin, routeOptions,
    isRoutesLoading, routesError, reload, previewType, selectPreviewType, previewRoute, mapCenter, userLocation,
    sheetHeight, measureSheet, mapMarkers, selectRoute, searchDestination
  }: RouteComparison = useRouteComparison(
    route.params,
    (selected) => navigation.navigate("RouteDetail", selected),
    () => navigation.navigate("PlaceSearch", {
      mode: PlaceSearchMode.DESTINATION, origin: { source: OriginSource.NONE }, keyword: ""
    }),
  );

  if (!destinationSelection.isSelected) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={searchDestination}
            accessibilityRole="button"
            style={({ pressed }: PressableStateCallbackType) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>목적지 검색하기</Text>
          </Pressable>
        }
      />
    );
  }

  const destination: NativeDestination = destinationSelection.destination;
  const isOriginLoading: boolean = originState.status === OriginStatus.LOCATING;

  const routeOptionCards: ReactElement[] = [];
  for (const option of routeOptions) {
    const isActive: boolean = option.type === previewType;
    routeOptionCards.push(
      <RouteOptionCard
        key={option.id}
        option={option}
        isActive={isActive}
        onPreview={() => selectPreviewType(option.type)}
        onOpenDetail={() => selectRoute(option)}
      />,
    );
  }

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={mapCenter}
        level={4}
        markers={mapMarkers}
        path={previewRoute?.path}
        currentLocation={userLocation.status === UserLocationStatus.LOCATED ? userLocation.position : undefined}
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
              onPress={() => navigation.navigate("PlaceSearch", {
                mode: PlaceSearchMode.DESTINATION, origin: originToCarry, keyword: destination.name
              })}
              accessibilityRole="button"
              style={styles.endpointPill}
            >
              <Text style={styles.endpointText} numberOfLines={1}>
                {originLabel} → {destination.name}
              </Text>
              <Text style={styles.endpointEdit}>변경</Text>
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
            {originState.status !== OriginStatus.READY ? (
              <View style={styles.originCard}>
                <Text style={styles.originTitle}>현재 위치 확인이 필요해요</Text>
                <Text style={styles.originDesc}>
                  위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수 있어요.
                </Text>
                {originState.status === OriginStatus.FAILED && (
                  <Text style={styles.errorText}>{originState.message}</Text>
                )}
                <Pressable
                  onPress={requestOrigin}
                  disabled={isOriginLoading}
                  accessibilityRole="button"
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.cta,
                    pressed && styles.pressed,
                    isOriginLoading && styles.ctaDisabled,
                  ]}
                >
                  {isOriginLoading ? (
                    <ActivityIndicator size="small" color={colors.primaryInk} />
                  ) : (
                    <Text style={styles.ctaText}>현재 위치 확인</Text>
                  )}
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.ORIGIN })}
                  accessibilityRole="button"
                  style={styles.linkButton}
                >
                  <Text style={styles.linkText}>위치가 안 잡히면, 출발지 직접 선택하기</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {routeOptions.length > 0 && <RouteScoreNote />}
                {isRoutesLoading && (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={colors.blue} />
                    <Text style={styles.loadingText}>실시간 경로를 불러오는 중입니다.</Text>
                  </View>
                )}
                {!isRoutesLoading && routeOptions.length === 0 && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorBoxText}>{routesError}</Text>
                    <Pressable
                      onPress={reload}
                      accessibilityRole="button"
                      style={({ pressed }: PressableStateCallbackType) => [
                        styles.retryButton, pressed && styles.pressed
                      ]}
                    >
                      <Text style={styles.retryButtonText}>다시 시도</Text>
                    </Pressable>
                  </View>
                )}
                {routeOptionCards}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
