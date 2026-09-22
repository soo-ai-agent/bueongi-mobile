import { colors, spacing } from "../../common/lib/theme";
import { useMemo } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import { MapBackButton } from "../../common/components/map/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { styles } from "./RouteComparisonScreen.styles";
import { setSelectedDestination } from "../../common/lib/appData";
import { useRouteComparison } from "../hooks/useRouteComparison";
import { type LatLng, type NativeDestination, type RouteOption } from "../../common/types/types";
import { decodeRouteParam, encodeRouteParam } from "../../common/lib/routeParams";
import { setActiveRouteSelection } from "../lib/activeRouteSelection";
import { countSafetySpots, type SafetySpotCount } from "../lib/safetySpotCounts";
import { RouteScoreNote } from "../components/RouteScoreNote";
import { useMapPoiCard, type MapPoiCard } from "../../common/hooks/useMapPoiCard";

export function RouteComparisonScreen() {
  const insets: EdgeInsets = useSafeAreaInsets();
  const poiCard: MapPoiCard = useMapPoiCard();
  const params = useLocalSearchParams<{ destination?: string; manualOrigin?: string }>();
  // URL 파라미터 문자열이 같으면 같은 객체를 유지한다 — 렌더마다 새 객체면 훅의 effect 가 무한 발화한다.
  const paramDestination = useMemo(
    () => decodeRouteParam<NativeDestination>(params.destination), [params.destination],
  );
  const paramManualOrigin = useMemo(
    () => decodeRouteParam<LatLng>(params.manualOrigin), [params.manualOrigin],
  );
  const {
    destination, origin, originLoading, originError, requestOrigin, routeOptions, routesLoading,
    routesError, reload, previewType, selectPreviewType, previewRoute, mapCenter, currentPosition,
    sheetHeight, measureSheet, mapMarkers,
    selectRoute
  } = useRouteComparison(
    {
      destination: paramDestination,
      manualOrigin: paramManualOrigin,
    },
    (option, selectedOrigin, selectedDestination) => {
      // 경로 좌표열·단계 목록은 URL 파라미터로 나르기엔 크다 — 보관소에 담고 이동한다.
      setActiveRouteSelection({
        route: option, origin: selectedOrigin, destination: selectedDestination
      });
      router.push("/route-detail");
    },
  );

  if (!destination) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={async () => {
              await setSelectedDestination();
              router.push("/place-search");
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>목적지 검색하기</Text>
          </Pressable>
        }
      />
    );
  }

  return (
    <View style={styles.root}>
      {mapCenter && (
        <KakaoMapView
          center={mapCenter}
          level={4}
          markers={mapMarkers}
          path={previewRoute?.path}
          {...(currentPosition ? { currentLocation: currentPosition } : {})}
          poiCardTopInset={insets.top + spacing(3)}
          onPoiCardHeightChange={poiCard.changeHeight}
          fitPathBottomInset={sheetHeight}
          style={styles.map}
        />
      )}
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        {!poiCard.open && (
          <View style={styles.header}>
            <MapBackButton onPress={() => router.back()} />
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/place-search",
                  params: {
                    keyword: destination.name,
                    ...(origin ? { currentOrigin: encodeRouteParam(origin) } : {}),
                  },
                })
              }
              accessibilityRole="button"
              style={styles.endpointPill}
            >
              <Text style={styles.endpointText} numberOfLines={1}>
                {origin ? "현재 위치" : "출발지 미확인"} → {destination.name}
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
            {!origin ? (
              <View style={styles.originCard}>
                <Text style={styles.originTitle}>현재 위치 확인이 필요해요</Text>
                <Text style={styles.originDesc}>
                  위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수 있어요.
                </Text>
                {originError && <Text style={styles.errorText}>{originError}</Text>}
                <Pressable
                  onPress={requestOrigin}
                  disabled={originLoading}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.cta,
                    pressed && styles.pressed,
                    originLoading && styles.ctaDisabled,
                  ]}
                >
                  {originLoading ? (
                    <ActivityIndicator size="small" color={colors.primaryInk} />
                  ) : (
                    <Text style={styles.ctaText}>현재 위치 확인</Text>
                  )}
                </Pressable>
                <Pressable
                  onPress={() => router.push({ pathname: "/place-search", params: { asOrigin: "true" } })}
                  accessibilityRole="button"
                  style={styles.linkButton}
                >
                  <Text style={styles.linkText}>위치가 안 잡히면, 출발지 직접 선택하기</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {routeOptions.length > 0 && <RouteScoreNote />}
                {routesLoading && (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={colors.blue} />
                    <Text style={styles.loadingText}>실시간 경로를 불러오는 중입니다.</Text>
                  </View>
                )}
                {!routesLoading && routeOptions.length === 0 && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorBoxText}>
                      {routesError ?? "경로를 불러올 수 없어요."}
                    </Text>
                    <Pressable
                      onPress={reload}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
                    >
                      <Text style={styles.retryButtonText}>다시 시도</Text>
                    </Pressable>
                  </View>
                )}
                {routeOptions.map((option) => (
                  <RouteOptionCard
                    key={option.id}
                    option={option}
                    active={option.type === previewType}
                    onPreview={() => selectPreviewType(option.type)}
                    onOpenDetail={() => selectRoute(option)}
                  />
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

function RouteOptionCard({
  option,
  active,
  onPreview,
  onOpenDetail,
}: {
  option: RouteOption;
  active: boolean;
  onPreview: () => void;
  onOpenDetail: () => void;
}) {
  // 추천 카드는 있는 것만 짧게 보여 준다(0 까지 세어 보려면 경로 상세로 간다).
  const safetySpotCounts: SafetySpotCount[] = countSafetySpots(option.markers)
    .filter((spot) => spot.count > 0);

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="button"
      style={[styles.optionCard, active && styles.optionCardActive]}
    >
      <View style={styles.optionHeader}>
        <View style={styles.optionTitleWrap}>
          <Text style={[styles.optionName, active && styles.optionNameActive]}>{option.name}</Text>
          <Text style={styles.optionMeta}>
            {option.time} · {option.dist}
          </Text>
        </View>
        <Pressable
          onPress={onOpenDetail}
          accessibilityRole="button"
          accessibilityLabel={`${option.name} 경로 보기`}
          style={({ pressed }) => [styles.detailButton, pressed && styles.pressed]}
        >
          <Text style={styles.detailButtonText}>경로 보기</Text>
        </Pressable>
      </View>

      {option.score > 0 ? (
        <Text style={styles.scoreLine}>
          <Text style={styles.scoreLabel}>안전 점수 </Text>
          <Text style={styles.scoreValue}>{option.score}점</Text>
        </Text>
      ) : (
        option.tags.length > 0 && (
          <View style={styles.tagRow}>
            {option.tags.map((tag) => (
              <View key={tag.text} style={styles.tag}>
                <Text style={styles.tagText}>{tag.text}</Text>
              </View>
            ))}
          </View>
        )
      )}

      {safetySpotCounts.length > 0 && (
        <View style={styles.safetySpotRow}>
          {safetySpotCounts.map((f) => (
            <View key={f.type} style={styles.safetySpotChip}>
              <Text style={styles.safetySpotChipText}>
                {f.label} {f.count}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}
