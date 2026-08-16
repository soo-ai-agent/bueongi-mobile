import { colors, spacing } from "../../common/lib/theme";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type EdgeInsets,
} from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import { MAP_TOP_CONTROLS_HEIGHT } from "../../common/lib/theme";
import { MapBackButton } from "../../common/components/map/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { styles } from "./RouteComparisonScreen.styles";
import { setSelectedDestination } from "../../common/lib/appData";
import { useRouteComparison } from "../hooks/useRouteComparison";
import { type RouteMapPoi, type RouteOption } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { MapMarkerType } from "../../common/enums/map";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const {
    destination,
    origin,
    originLoading,
    originError,
    requestOrigin,
    routeOptions,
    routesLoading,
    routesError,
    reload,
    previewType,
    selectPreviewType,
    previewRoute,
    mapCenter,
    mapMarkers,
    selectRoute,
  } = useRouteComparison(
    { destination: route.params?.destination, manualOrigin: route.params?.manualOrigin },
    (option, selectedOrigin, selectedDestination) =>
      navigation.navigate("RouteDetail", {
        route: option,
        origin: selectedOrigin,
        destination: selectedDestination,
      }),
  );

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
  const safetySpotCounts = FACILITY_LABELS.map((f) => ({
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
            <View key={f.label} style={styles.safetySpotChip}>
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
