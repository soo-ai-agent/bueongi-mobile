import { useEffect, useMemo, useState } from "react";
import { colors, spacing } from "../theme";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type EdgeInsets,
} from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  KakaoMapView,
  MAP_TOP_CONTROLS_HEIGHT,
  type MapMarker,
} from "../components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { styles } from "./RouteComparisonScreen.styles";

import {
  commitRecentDestination,
  loadSelectedDestination,
  setSelectedDestination,
} from "../appData";
import { getCurrentOrigin, getOriginErrorMessage } from "../location";
import {
  MapMarkerType,
  RouteType,
  type LatLng,
  type NativeDestination,
  type RouteMapPoi,
  type RouteOption,
} from "../types";
import type { RootStackParamList } from "../navigationTypes";
import { useSafeRoutes } from "./useSafeRoutes";
const MAX_MAP_COORDINATE: number = 180;

function hasValidCoordinates(dest: NativeDestination): boolean {
  return (
    Number.isFinite(dest.lat) &&
    Number.isFinite(dest.lng) &&
    Math.abs(dest.lat) <= 90 &&
    Math.abs(dest.lng) <= MAX_MAP_COORDINATE
  );
}
function poiToMapMarker(poi: RouteMapPoi): MapMarker {
  return {
    lat: poi.lat,
    lng: poi.lng,
    type: poi.type,
    name: poi.name,
    purpose: poi.purpose,
    cameraCount: poi.cameraCount,
    address: poi.address,
    phone: poi.phone,
  };
}

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const [destination, setDestination] = useState<NativeDestination | undefined>(
    route.params?.destination,
  );
  const [origin, setOrigin] = useState<LatLng | undefined>(
    route.params?.manualOrigin,
  );
  const [originLoading, setOriginLoading] = useState(false);
  const [originError, setOriginError] = useState("");
  const [previewType, setPreviewType] = useState<RouteType>(RouteType.SAFE);

  const paramDestination = route.params?.destination;
  const paramManualOrigin = route.params?.manualOrigin;
  useEffect(() => {
    if (paramDestination) {
      setDestination(paramDestination);
      return;
    }
    let active: boolean = true;
    loadSelectedDestination().then((loaded) => {
      if (active && loaded) {
        setDestination(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [paramDestination]);
  useEffect(() => {
    if (paramManualOrigin) {
      setOrigin(paramManualOrigin);
      setOriginError("");
    }
  }, [paramManualOrigin]);

  const canRequestRoute =
    destination !== undefined && hasValidCoordinates(destination);
  const { routeOptions, routesLoading, routesError, reload } = useSafeRoutes(
    origin,
    destination,
    canRequestRoute,
  );

  const requestOrigin = async () => {
    setOriginLoading(true);
    setOriginError("");
    try {
      setOrigin(await getCurrentOrigin());
    } catch (error) {
      setOriginError(
        getOriginErrorMessage(
          error instanceof Error ? error : new Error("현재 위치 확인 실패"),
        ),
      );
    } finally {
      setOriginLoading(false);
    }
  };

  const handleSelectRoute = async (option: RouteOption) => {
    if (!origin || !destination) {
      return;
    }
    await commitRecentDestination(destination);
    navigation.navigate("RouteDetail", { route: option, origin, destination });
  };

  const previewRoute: RouteOption | undefined = useMemo(() => {
    if (routeOptions.length === 0) {
      return undefined;
    }
    return routeOptions.find((r) => r.type === previewType) ?? routeOptions[0];
  }, [routeOptions, previewType]);

  const mapCenter = origin ?? destination;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    if (!destination) {
      return [];
    }
    const fromRoute = (previewRoute?.markers ?? []).map(poiToMapMarker);
    if (fromRoute.length > 0) {
      return fromRoute;
    }
    const fallback: MapMarker[] = [
      { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
    ];
    if (origin) {
      fallback.unshift({
        lat: origin.lat,
        lng: origin.lng,
        type: MapMarkerType.START,
      });
    }
    return fallback;
  }, [previewRoute, destination, origin]);

  if (!destination) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={async () => {
              await setSelectedDestination();
              navigation.navigate("PlaceSearch");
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
          level={5}
          markers={mapMarkers}
          path={previewRoute?.path}
          poiCardTopInset={insets.top + MAP_TOP_CONTROLS_HEIGHT}
          style={styles.map}
        />
      )}
      <SafeAreaView
        pointerEvents="box-none"
        style={styles.headerSafe}
        edges={["top"]}
      >
        <View style={styles.header}>
          <MapBackButton onPress={navigation.goBack} />
          <Pressable
            onPress={() =>
              navigation.navigate(
                "PlaceSearch",
                origin ? { currentOrigin: origin } : {},
              )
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
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View
          style={[styles.sheet, { paddingBottom: spacing(4) + insets.bottom }]}
        >
          <View style={styles.handle} />
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            {!origin ? (
              <View style={styles.originCard}>
                <Text style={styles.originTitle}>
                  현재 위치 확인이 필요해요
                </Text>
                <Text style={styles.originDesc}>
                  위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수
                  있어요.
                </Text>
                {originError && (
                  <Text style={styles.errorText}>{originError}</Text>
                )}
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
                  onPress={() =>
                    navigation.navigate("PlaceSearch", { asOrigin: true })
                  }
                  accessibilityRole="button"
                  style={styles.linkButton}
                >
                  <Text style={styles.linkText}>
                    위치가 안 잡히면, 출발지 직접 선택하기
                  </Text>
                </Pressable>
              </View>
            ) : (
              <>
                {routesLoading && (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={colors.blue} />
                    <Text style={styles.loadingText}>
                      실시간 경로를 불러오는 중입니다.
                    </Text>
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
                      style={({ pressed }) => [
                        styles.retryButton,
                        pressed && styles.pressed,
                      ]}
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
                    onPreview={() => setPreviewType(option.type)}
                    onOpenDetail={() => handleSelectRoute(option)}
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

const FACILITY_LABELS: { type: RouteMapPoi["type"]; label: string }[] = [
  { type: MapMarkerType.CCTV, label: "CCTV" },
  { type: MapMarkerType.BELL, label: "비상벨" },
  { type: MapMarkerType.SAFEHOUSE, label: "안심집" },
  { type: MapMarkerType.POLICE, label: "지구대" },
  { type: MapMarkerType.LAMP, label: "가로등" },
];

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
  const facilityCounts = FACILITY_LABELS.map((f) => ({
    label: f.label,
    count: (option.markers ?? []).filter((m) => m.type === f.type).length,
  })).filter((f) => f.count > 0);

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="button"
      style={[styles.optionCard, active && styles.optionCardActive]}
    >
      <View style={styles.optionHeader}>
        <View style={styles.optionTitleWrap}>
          <Text style={[styles.optionName, active && styles.optionNameActive]}>
            {option.name}
          </Text>
          <Text style={styles.optionMeta}>
            {option.time} · {option.dist}
          </Text>
        </View>
        <Pressable
          onPress={onOpenDetail}
          accessibilityRole="button"
          accessibilityLabel={`${option.name} 경로 보기`}
          style={({ pressed }) => [
            styles.detailButton,
            pressed && styles.pressed,
          ]}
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
            {option.tags.map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>{tag.text}</Text>
              </View>
            ))}
          </View>
        )
      )}

      {facilityCounts.length > 0 && (
        <View style={styles.facilityRow}>
          {facilityCounts.map((f) => (
            <View key={f.label} style={styles.facilityChip}>
              <Text style={styles.facilityChipText}>
                {f.label} {f.count}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}
