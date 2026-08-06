import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { spacing } from "../theme";
import { Alert, Pressable, Share, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type EdgeInsets,
} from "react-native-safe-area-context";
import * as Location from "expo-location";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  KakaoMapView,
  MAP_TOP_CONTROLS_HEIGHT,
  type MapMarker,
} from "../components/KakaoMapView";
import { styles } from "./NavigationScreen.styles";

import { MapMarkerType, type LatLng, type RouteOption } from "../types";
import type { RootStackParamList } from "../navigationTypes";
import { haversineMeters, pathLengthMeters, remainingPath } from "../geo";
import {
  formatDistanceKo,
  normalizeRouteType,
  parseEtaMinutes,
} from "../routeProgress";
import { useOffRouteReroute } from "../useOffRouteReroute";
import { preloadInterstitial } from "../ads/interstitial";
import { expectedArrivalAt, msUntilCheckIn } from "../arrivalCheckIn";
import { ShareStatus, useShareSession } from "./useShareSession";
const STEP_ADVANCE_METERS: number = 15;
const ARRIVAL_METERS: number = 30;
const ARRIVAL_CONFIRM_SAMPLES: number = 2;
function composeRunningLateMessage(
  destinationName: string,
  shareUrl: string,
): string {
  const where: string = destinationName.trim() || "목적지";
  const text: string = `[부엉이 안심귀가] ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url = shareUrl.trim();
  return url ? `${text}\n${url}` : text;
}

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

export function NavigationScreen({ navigation, route }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { route: initialRoute, origin, destination } = route.params;
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [livePosition, setLivePosition] = useState<LatLng>(origin);
  const [heading, setHeading] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() =>
    parseEtaMinutes(initialRoute.time, 24),
  );
  const [checkInOpen, setCheckInOpen] = useState(false);
  // 시설 팝업(WebView)의 실측 높이 — 열려 있는 동안 상단 배너들을 그 아래로 밀어 겹침을 막는다.
  const [poiCardHeight, setPoiCardHeight] = useState(0);
  const navStartedAtRef = useRef(Date.now());
  const [initialEtaMin] = useState(() =>
    parseEtaMinutes(initialRoute.time, 24),
  );

  const destinationPoint: LatLng = useMemo<LatLng>(
    () => ({ lat: destination.lat, lng: destination.lng }),
    [destination],
  );
  const steps = routeOption.steps;
  const routePath = routeOption.path;
  const facilityMarkers = useMemo(
    () =>
      routeOption.markers.filter(
        (marker) =>
          marker.type !== MapMarkerType.START &&
          marker.type !== MapMarkerType.END,
      ),
    [routeOption],
  );
  const stepRemaining = useMemo(
    () =>
      steps.slice(currentStepIdx).reduce(
        (acc, s) => ({
          dist: acc.dist + s.distanceM,
          time: acc.time + s.timeS,
        }),
        { dist: 0, time: 0 },
      ),
    [steps, currentStepIdx],
  );
  const pathRemainingM = useMemo(
    () =>
      routePath && routePath.length >= 2 && livePosition
        ? pathLengthMeters(remainingPath(routePath, livePosition))
        : 0,
    [routePath, livePosition],
  );
  const remainingDistanceM =
    stepRemaining.dist > 0 ? stepRemaining.dist : pathRemainingM;
  const remainingTimeS = stepRemaining.time;
  const displayPath = useMemo(
    () =>
      routePath && routePath.length >= 2 && livePosition
        ? remainingPath(routePath, livePosition)
        : routePath,
    [routePath, livePosition],
  );
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [
      {
        lat: routeOrigin.lat,
        lng: routeOrigin.lng,
        type: MapMarkerType.START,
      },
      {
        lat: destination.lat,
        lng: destination.lng,
        type: MapMarkerType.END,
      },
    ];
    if (livePosition) {
      markers.push({
        lat: livePosition.lat,
        lng: livePosition.lng,
        type: MapMarkerType.CURRENT_LOCATION,
      });
    }
    for (const facility of facilityMarkers) {
      markers.push({
        lat: facility.lat,
        lng: facility.lng,
        type: facility.type,
        name: facility.name,
        purpose: facility.purpose,
        cameraCount: facility.cameraCount,
        address: facility.address,
        phone: facility.phone,
      });
    }
    return markers;
  }, [routeOrigin, destination, livePosition, facilityMarkers]);

  const mapCenter: LatLng = livePosition ?? routeOrigin ?? destinationPoint;
  const distanceText: string =
    remainingDistanceM > 0
      ? formatDistanceKo(remainingDistanceM)
      : routeOption.dist;
  const minutesLeft: number =
    remainingTimeS > 0
      ? Math.max(1, Math.round(remainingTimeS / 60))
      : timeLeft;
  const { shareUrl, shareStatus, isGuardianWatching, endShareSession } =
    useShareSession(
      livePosition,
      remainingDistanceM,
      remainingTimeS,
      initialEtaMin,
    );
  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const arrivedRef = useRef(false);
  const arrivalStreakRef = useRef(0);
  const onOffRouteGeoFix = useOffRouteReroute({
    isTripActive: true,
    destination,
    routePath,
    currentType: normalizeRouteType(routeOption.type),
    onRerouted: (next, current) => {
      setRouteOption(next);
      setRouteOrigin(current);
      setCurrentStepIdx(0);
      setTimeLeft((prev) => parseEtaMinutes(next.time, prev));
    },
    onRerouteFailed: () => {
      console.warn("[길안내] 경로 재탐색 실패 — 기존 경로 유지");
    },
  });
  const handleArrived = useCallback(() => {
    if (arrivedRef.current) {
      return;
    }
    arrivedRef.current = true;
    endShareSession();
    setCheckInOpen(false);
    navigation.replace("Arrived", { destinationName: destination.name });
  }, [destination.name, endShareSession, navigation]);
  useEffect(() => {
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, []);
  useEffect(() => {
    preloadInterstitial();
  }, []);
  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;
    let headingSubscription: Location.LocationSubscription | undefined;
    let cancelled: boolean = false;
    const start = async () => {
      let permission: Location.LocationPermissionResponse;
      try {
        permission = await Location.requestForegroundPermissionsAsync();
      } catch {
        Alert.alert(
          "위치 오류",
          "위치 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
        );
        return;
      }
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        Alert.alert(
          "위치 권한 필요",
          "길안내 중 실시간 위치가 필요해요. 설정에서 위치 권한을 허용해 주세요.",
        );
        return;
      }
      try {
        [subscription, headingSubscription] = await Promise.all([
          Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced,
              timeInterval: 3000,
              distanceInterval: 5,
            },
            (position) => {
              const current = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              };
              setLivePosition((prev) =>
                prev && prev.lat === current.lat && prev.lng === current.lng
                  ? prev
                  : current,
              );
              onOffRouteGeoFix(current);
              setCurrentStepIdx((prev) => {
                const stepList = stepsRef.current;
                if (stepList.length === 0 || prev >= stepList.length - 1) {
                  return prev;
                }
                const nextStep = stepList[prev + 1];
                const distance: number = haversineMeters(current, {
                  lat: nextStep.lat,
                  lng: nextStep.lng,
                });
                return distance < STEP_ADVANCE_METERS
                  ? Math.min(prev + 1, stepList.length - 1)
                  : prev;
              });
            },
          ),
          Location.watchHeadingAsync((result) => {
            const nextHeading =
              result.trueHeading >= 0 ? result.trueHeading : result.magHeading;
            setHeading(nextHeading);
          }),
        ]);
      } catch {
        Alert.alert(
          "위치 오류",
          "현재 위치를 추적하지 못했어요. 실내·지하는 신호가 약할 수 있어요.",
        );
        return;
      }
      if (cancelled) {
        subscription.remove();
        headingSubscription.remove();
        subscription = undefined;
        headingSubscription = undefined;
      }
    };
    void start();
    return () => {
      cancelled = true;
      subscription?.remove();
      headingSubscription?.remove();
    };
  }, [onOffRouteGeoFix]);
  useEffect(() => {
    if (!livePosition || arrivedRef.current) {
      return;
    }
    if (haversineMeters(livePosition, destinationPoint) > ARRIVAL_METERS) {
      arrivalStreakRef.current = 0;
      return;
    }
    arrivalStreakRef.current += 1;
    if (arrivalStreakRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      handleArrived();
    }
  }, [livePosition, destinationPoint, handleArrived]);
  useEffect(() => {
    const target: number = expectedArrivalAt(
      navStartedAtRef.current,
      initialEtaMin,
    );
    const delay: number = Math.max(0, msUntilCheckIn(target, Date.now()));
    const timer: NodeJS.Timeout = setTimeout(() => {
      if (!arrivedRef.current) {
        setCheckInOpen(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [initialEtaMin]);
  useEffect(() => {
    if (steps.length > 0) {
      return;
    }
    const timer: NodeJS.Timeout = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 60000);
    return () => clearInterval(timer);
  }, [steps.length]);
  const handleShareLink = async () => {
    const url = shareUrl;
    if (!url) {
      Alert.alert(
        "공유 준비 중",
        "공유 링크를 준비하고 있어요. 잠시 후 다시 눌러 주세요.",
      );
      return;
    }
    try {
      await Share.share({ message: url });
    } catch {
      Alert.alert(
        "공유 실패",
        "공유 화면을 열지 못했어요. 다시 시도해 주세요.",
      );
    }
  };
  const handleCheckInNotify = async () => {
    try {
      await Share.share({
        message: composeRunningLateMessage(destination.name, shareUrl),
      });
    } catch {
      Alert.alert("알림", "알림 전송에 실패했어요. 다시 시도해 주세요.");
    }
    setCheckInOpen(false);
  };

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={mapCenter}
        level={4}
        markers={mapMarkers}
        path={displayPath}
        currentLocation={livePosition}
        heading={heading}
        showLocationControls
        poiCardTopInset={insets.top + MAP_TOP_CONTROLS_HEIGHT}
        onPoiCardHeightChange={setPoiCardHeight}
        style={styles.map}
      />
      <SafeAreaView
        pointerEvents="box-none"
        style={styles.topSafe}
        edges={["top"]}
      >
        <View pointerEvents="box-none" style={styles.topRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </Pressable>
        </View>

        {/* 시설 팝업(WebView 상단 카드)이 열려 있으면 그 높이 + 여백만큼 내려 배너가 팝업을 덮지 않게 한다.
            팝업은 상단 컨트롤 아래(poiCardTopInset)에서 시작하므로, 여기 배너들만 밀면 겹침이 사라진다. */}
        <View
          pointerEvents="box-none"
          style={poiCardHeight > 0 && { marginTop: poiCardHeight + spacing(2) }}
        >
        {isGuardianWatching && (
          <View style={styles.watchingBanner}>
            <Text style={styles.watchingText}>
              🦉 부엉이 동행 중 · 보호자가 위치를 보고 있어요
            </Text>
          </View>
        )}

        {shareStatus === ShareStatus.EXPIRED && (
          <View style={styles.shareExpiredBanner}>
            <Text style={styles.shareExpiredText}>
              위치 공유가 만료됐어요 · 뒤로 가 경로를 다시 시작해 주세요
            </Text>
          </View>
        )}

        {shareStatus === ShareStatus.DELAYED && (
          <View style={styles.shareDelayedBanner}>
            <Text style={styles.shareDelayedText}>
              위치 전송이 지연되고 있어요 · 재연결 중…
            </Text>
          </View>
        )}

        {checkInOpen && (
          <View style={styles.checkInCard}>
            <Text style={styles.checkInTitle}>도착 예정 시간이 지났어요</Text>
            <Text style={styles.checkInDesc}>
              아직 이동 중이라면 보호자에게 상황을 알려 주세요.
            </Text>
            <View style={styles.checkInActions}>
              <Pressable
                onPress={handleCheckInNotify}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.checkInNotify,
                  pressed && styles.checkInPressed,
                ]}
              >
                <Text style={styles.checkInNotifyText}>
                  ↗ 보호자에게 알리기
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setCheckInOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="알림 닫기"
                style={({ pressed }) => [
                  styles.checkInClose,
                  pressed && styles.checkInPressed,
                ]}
              >
                <Text style={styles.checkInCloseText}>닫기</Text>
              </Pressable>
            </View>
          </View>
        )}
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.bottomSafe}>
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: spacing(6) + insets.bottom },
          ]}
        >
          <View style={styles.remainingRow}>
            {minutesLeft > 0 ? (
              <>
                <Text style={styles.minutes}>
                  {minutesLeft}
                  <Text style={styles.minutesUnit}>분</Text>
                </Text>
                <Text style={styles.remainingMeta}>남음 ({distanceText})</Text>
              </>
            ) : (
              <>
                <Text style={styles.almost}>거의 다 왔어요</Text>
                <Text style={styles.remainingMeta}>({distanceText})</Text>
              </>
            )}
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={handleShareLink}
              accessibilityRole="button"
              accessibilityLabel="보호자에게 위치 링크 공유"
              style={({ pressed }) => [
                styles.shareButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.shareButtonText}>↗ 공유</Text>
            </Pressable>
            <Pressable
              onPress={handleArrived}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.arriveButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.arriveButtonText}>⌂ 귀가 완료</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}
