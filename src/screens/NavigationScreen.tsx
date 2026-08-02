import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, Share, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KakaoMapView, type MapMarker } from '../components/KakaoMapView';
import { spacing } from '../theme';
import type { LatLng, RouteOption } from '../types';
import type { RootStackParamList } from '../navigationTypes';
import { haversineMeters, pathLengthMeters, remainingPath } from '../geo';
import { formatDistanceKo, normalizeRouteType, parseEtaMinutes } from '../routeProgress';
import { useOffRouteReroute } from '../useOffRouteReroute';
import { preloadInterstitial } from '../ads/interstitial';
import { expectedArrivalAt, msUntilCheckIn } from '../arrivalCheckIn';
import { useShareSession } from './useShareSession';
import { styles } from './NavigationScreen.styles';

/**
 * 길안내(네이티브, 지도) — 웹 `src/pages/Navigation.tsx`의 RN 이식. 사용자 흐름의 마지막 WebView 화면을 대체한다.
 *
 * 담는 것(계약 그대로, 재구현 아님): 실시간 지도(현위치 🦉 + 남은 경로선 + 시설 마커, follow) · 화면 켜둠(expo-keep-awake) ·
 * 위치 공유(세션 생성 + 5초 위치 전송 루프 + share_url 공유 + 보호자 시청 표시 + 종료) · 경로 이탈 재탐색(safe-compare 재호출) ·
 * 도착 감지(근접 시 공유 종료 + Arrived로 전이). 안전점수·경로·공유 로직은 전부 백엔드 API이고 여기선 호출·표시만 한다.
 *
 * 재진입 상태(웹 activeTrip): 네이티브는 선택 경로를 네비게이션 param(route/origin/destination)으로 받아 화면이 자체 보유하므로,
 * 별도 영속(appData.activeTrip)은 두지 않는다(소비처 없음 = YAGNI). 재탐색으로 갱신된 경로/출발지는 화면 로컬 상태로 유지된다.
 */

/** 다음 단계 15m 이내 접근 시 전진하는 판정 반경(m). */
const STEP_ADVANCE_METERS: number = 15;
/** 도착지 이 반경(m) 안에 (연속 확인 후) 들면 도착으로 보고 공유 종료 + Arrived로 전이한다. */
const ARRIVAL_METERS: number = 30;
/** 도착 반경 안에 연속 이 횟수만큼 머무를 때만 자동 도착으로 확정한다 — 단발 GPS 튐·스쳐 지나감 오탐 방지(경로 이탈 판정과 동일 방식). */
const ARRIVAL_CONFIRM_SAMPLES: number = 2;

/**
 * 미도착 안전망 지연 알림 문구(웹 composeRunningLateShareMessage 동형). 공유 링크가 있으면 함께 보낸다.
 * 링크가 없으면(공유 미시작) 링크 없이 지연 사실만 전한다(깨진 링크·거짓 위치 방지).
 */
function composeRunningLateMessage(destinationName: string, shareUrl: string | null): string {
  const where: string = destinationName.trim() || '목적지';
  const text: string = `[부엉이 안심귀가] ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url: string | undefined = shareUrl?.trim();
  return url ? `${text}\n${url}` : text;
}

type Props = NativeStackScreenProps<RootStackParamList, 'Navigation'>;

export function NavigationScreen({ navigation, route }: Props) {
  // 하단 인셋은 시트 '바깥' 패딩이 아니라 '안쪽' 여백으로 넣는다 — 배경이 화면 맨 아래까지 닿게.
  const insets: EdgeInsets = useSafeAreaInsets();
  const { route: initialRoute, origin, destination } = route.params;

  // 재탐색으로 갱신되는 경로/출발지는 화면 로컬 상태(웹 activeTrip.apiRoute/routeOrigin 대응).
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  // null = 아직 GPS 위치를 못 받음(첫 fix 전) — 지도는 전체 경로를 그대로 보여준다.
  const [livePosition, setLivePosition] = useState<LatLng | null>(origin);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => parseEtaMinutes(initialRoute.time, 24)); // 단계 없을 때 폴백 카운트다운(분)
  // 미도착 안전망: 예정 도착 시각이 지나도 미도착이면 보호자 알림 유도 카드를 띄운다.
  const [checkInOpen, setCheckInOpen] = useState(false);
  const navStartedAtRef = useRef(Date.now()); // 길안내 시작 시각(예정 도착 시각 기준). 네이티브는 trip 미영속이라 진입 시 캡처.
  const [initialEtaMin] = useState(() => parseEtaMinutes(initialRoute.time, 24));

  const destinationPoint: LatLng = useMemo<LatLng>(() => ({ lat: destination.lat, lng: destination.lng }), [destination]);

  // 단계별 안내(백엔드 steps). 키 미설정 등으로 없을 수 있다 → 빈 배열 폴백(남은 시간/거리는 경로선 길이로 보완).
  const steps = useMemo(() => routeOption.steps ?? [], [routeOption]);
  const routePath: LatLng[] | undefined = routeOption.path;
  // 경로변 안심 시설 마커(출발/도착 제외 — 출발/도착은 아래 start/end 마커로 별도 표시).
  const facilityMarkers = useMemo(
    () => (routeOption.markers ? routeOption.markers.filter((m) => m.type !== 'start' && m.type !== 'end') : []),
    [routeOption],
  );

  // 현재 단계 이후 남은 거리/시간 합산(steps/currentStepIdx 파생값). per-step 값이 0(백엔드 미제공)이면 null.
  const stepRemaining = useMemo(
    () =>
      steps
        .slice(currentStepIdx)
        .reduce((acc, s) => ({ dist: acc.dist + s.distanceM, time: acc.time + s.timeS }), { dist: 0, time: 0 }),
    [steps, currentStepIdx],
  );
  // 남은 거리: steps 합산 우선, 없으면 현위치 기준 남은 경로선 길이(실시간 감소). 둘 다 없으면 총 거리 문자열 폴백.
  const pathRemainingM: number | null = useMemo(
    () =>
      routePath && routePath.length >= 2 && livePosition ? pathLengthMeters(remainingPath(routePath, livePosition)) : null,
    [routePath, livePosition],
  );
  const remainingDistanceM: number | null = stepRemaining.dist > 0 ? stepRemaining.dist : pathRemainingM;
  const remainingTimeS: number | null = stepRemaining.time > 0 ? stepRemaining.time : null;

  // 지도 선은 '현위치 투영점 → 도착지'의 남은 구간만. 위치를 아직 못 받았으면 전체 경로를 그대로 보여준다.
  const displayPath: LatLng[] | undefined = useMemo(
    () => (routePath && routePath.length >= 2 && livePosition ? remainingPath(routePath, livePosition) : routePath),
    [routePath, livePosition],
  );

  // 지도 마커: 출발(고정)·도착·현위치(🦉)·경로변 시설(실좌표만).
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [
      { lat: routeOrigin.lat, lng: routeOrigin.lng, type: 'start' },
      { lat: destination.lat, lng: destination.lng, type: 'end' },
    ];
    if (livePosition) {
      markers.push({ lat: livePosition.lat, lng: livePosition.lng, type: 'me' });
    }
    for (const facility of facilityMarkers) {
      if (typeof facility.lat === 'number' && typeof facility.lng === 'number') {
        markers.push({ lat: facility.lat, lng: facility.lng, type: facility.type });
      }
    }
    return markers;
  }, [routeOrigin, destination, livePosition, facilityMarkers]);

  const mapCenter: LatLng = livePosition ?? routeOrigin ?? destinationPoint;
  const currentStep = steps[currentStepIdx] ?? null;

  const distanceText: string = remainingDistanceM != null ? formatDistanceKo(remainingDistanceM) : routeOption.dist;
  const minutesLeft: number = remainingTimeS != null ? Math.max(1, Math.round(remainingTimeS / 60)) : timeLeft;

  // 위치 공유 세션(생성·5초 전송·백그라운드·시청 확인·종료)은 화면 전용 훅으로 내렸다 — UI는 링크·상태만 읽는다.
  const { shareUrl, shareStatus, isGuardianWatching, endShareSession } = useShareSession(
    livePosition,
    remainingDistanceM,
    remainingTimeS,
    initialEtaMin,
  );

  // 다음 단계 근접 판정에서 최신 steps를 재구독 없이 읽기 위한 ref.
  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  // 도착 처리 1회 가드(자동 근접 + 수동 '귀가 완료' 중복 방지).
  const arrivedRef = useRef(false);
  // 도착 반경 안 연속 체류 틱 수(스트릭). 단발 GPS 튐으로 조기 도착 확정되지 않게 ARRIVAL_CONFIRM_SAMPLES 확인용.
  const arrivalStreakRef = useRef(0);

  // 경로 이탈 감지·자동 재탐색(route 도메인 훅). 반환 콜백은 참조 안정 — watch 콜백에서 그대로 쓴다.
  const onOffRouteGeoFix = useOffRouteReroute({
    isTripActive: true,
    destination,
    routePath,
    currentType: normalizeRouteType(routeOption.type),
    onRerouted: (next, current) => {
      setRouteOption(next); // 새 경로선/시설/steps 즉시 반영
      setRouteOrigin(current); // 지도 출발점·남은 경로선 기준을 현재 위치로
      setCurrentStepIdx(0); // 잔여 거리/시간은 steps 파생값이라 새 경로 합계가 즉시 반영된다.
      setTimeLeft((prev) => parseEtaMinutes(next.time, prev));
    },
    onRerouteFailed: () => {
      // 재탐색 실패 시 기존 경로로 계속 안내한다(블로킹 팝업 없이 조용히 유지 — 웹 toast 대응).
      console.warn('[길안내] 경로 재탐색 실패 — 기존 경로 유지');
    },
  });

  // 도착 처리: 진행 중 공유 종료(멱등·실패 무시) 후 Arrived로 전이(스택 교체 — 완료된 안내로 되돌아가지 않게).
  const handleArrived = () => {
    if (arrivedRef.current) {
      return;
    }
    arrivedRef.current = true;
    endShareSession(); // 진행 중 공유 종료 + 영속 해제(멱등).
    setCheckInOpen(false); // 미도착 안전망 카드가 떠 있었다면 닫는다.
    navigation.replace('Arrived', { destinationName: destination.name });
  };

  // 화면 꺼짐 방지(길안내 중 GPS·안내 유지). 화면 이탈(언마운트) 시 해제 — 웹 useScreenWakeLock 대응.
  useEffect(() => {
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, []);

  // 전면광고 미리 로드 — 안전을 위해 길안내 중엔 노출하지 않고, 도착(ArrivalComplete)에서만 띄운다.
  useEffect(() => {
    preloadInterstitial();
  }, []);

  // 실시간 GPS 추적: 현재 위치 갱신 + 다음 단계 근접 시 전진 + 경로 이탈 감지. 마운트 1회 구독, 언마운트 시 remove.
  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    let cancelled: boolean = false;
    const start = async () => {
      let permission: Location.LocationPermissionResponse;
      try {
        permission = await Location.requestForegroundPermissionsAsync();
      } catch {
        Alert.alert('위치 오류', '위치 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
        return;
      }
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        Alert.alert('위치 권한 필요', '길안내 중 실시간 위치가 필요해요. 설정에서 위치 권한을 허용해 주세요.');
        return;
      }
      try {
        subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, timeInterval: 3000, distanceInterval: 5 },
          (position) => {
            const current = { lat: position.coords.latitude, lng: position.coords.longitude };
            // 좌표가 그대로면 기존 객체 유지(리렌더·지도 오버레이 재생성 방지).
            setLivePosition((prev) => (prev && prev.lat === current.lat && prev.lng === current.lng ? prev : current));
            // 경로 이탈 감지·재탐색(훅이 ref로 최신 경로/목적지 기준 판정).
            onOffRouteGeoFix(current);
            // 다음 단계 15m 이내 접근 시 전진(함수형 업데이트 + stepsRef로 최신 상태 읽기).
            setCurrentStepIdx((prev) => {
              const stepList = stepsRef.current;
              if (stepList.length === 0 || prev >= stepList.length - 1) {
                return prev;
              }
              const nextStep = stepList[prev + 1];
              const distance: number = haversineMeters(current, { lat: nextStep.lat, lng: nextStep.lng });
              return distance < STEP_ADVANCE_METERS ? Math.min(prev + 1, stepList.length - 1) : prev;
            });
          },
        );
      } catch {
        Alert.alert('위치 오류', '현재 위치를 추적하지 못했어요. 실내·지하는 신호가 약할 수 있어요.');
        return;
      }
      if (cancelled) {
        subscription.remove();
        subscription = null;
      }
    };
    void start();
    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [onOffRouteGeoFix]);

  // 도착 감지: 현위치가 도착지 근처(ARRIVAL_METERS)에 연속 ARRIVAL_CONFIRM_SAMPLES 틱 머무를 때만 자동 귀가 완료.
  // 단발 GPS 튐이나 도착지를 스쳐 지나가는 경우에 공유가 조기 종료되지 않게 한다(경로 이탈 재탐색과 동일한 연속-확인 방식).
  // 수동 '귀가 완료' 버튼은 이 확인 없이 즉시 처리된다(사용자가 명시적으로 눌렀으므로).
  useEffect(() => {
    if (!livePosition || arrivedRef.current) {
      return;
    }
    if (haversineMeters(livePosition, destinationPoint) > ARRIVAL_METERS) {
      arrivalStreakRef.current = 0; // 반경 밖 — 스트릭 초기화(스쳐 지나감 무시).
      return;
    }
    arrivalStreakRef.current += 1;
    if (arrivalStreakRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      handleArrived();
    }
  }, [livePosition, destinationPoint]);

  // 미도착 안전망: 예정 도착 시각(출발 + ETA + 여유)에 타이머를 걸고, 그 시각까지 귀가 완료(도착)하지 않으면
  // 상단에 보호자 알림 유도 카드를 띄운다. 자동 전송/푸시는 없다 — 사용자가 '보호자에게 알리기'를 눌러야 공유된다.
  // (도착 시 화면이 언마운트되며 아래 cleanup 으로 타이머가 해제된다.)
  useEffect(() => {
    const target: number = expectedArrivalAt(navStartedAtRef.current, initialEtaMin);
    const delay: number = Math.max(0, msUntilCheckIn(target, Date.now()));
    const timer: NodeJS.Timeout = setTimeout(() => {
      if (!arrivedRef.current) {
        setCheckInOpen(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [initialEtaMin]);

  // 단계 안내가 없을 때만(폴백) mock 카운트다운으로 ETA를 줄인다.
  useEffect(() => {
    if (steps.length > 0) {
      return;
    }
    const timer: NodeJS.Timeout = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 60000);
    return () => clearInterval(timer);
  }, [steps.length]);

  // 공유 버튼 — 위치 링크를 OS 공유 시트로 바로 공유한다(RN Share). 링크는 진입 시 미리 만들어 둔다.
  const handleShareLink = async () => {
    const url: string | null = shareUrl;
    if (!url) {
      Alert.alert('공유 준비 중', '공유 링크를 준비하고 있어요. 잠시 후 다시 눌러 주세요.');
      return;
    }
    try {
      await Share.share({ message: url });
    } catch {
      // 사용자 취소/공유 실패는 조용히 무시(정상 흐름 불방해).
    }
  };

  // 미도착 안전망 — 보호자에게 지연을 알린다(자동 전송 아님, 사용자 액션). 공유 중이면 실시간 위치 링크를 함께 보낸다.
  const handleCheckInNotify = async () => {
    try {
      await Share.share({ message: composeRunningLateMessage(destination.name, shareUrl) });
    } catch {
      Alert.alert('알림', '알림 전송에 실패했어요. 다시 시도해 주세요.');
    }
    setCheckInOpen(false);
  };

  return (
    <View style={styles.root}>
      {/* 동행 중 지도 — 실좌표 경로선 + 실시간 현재 위치 마커(follow: 지도 중심이 현위치를 따라간다). */}
      <KakaoMapView center={mapCenter} level={4} markers={mapMarkers} path={displayPath} style={styles.map} />

      {/* 상단 오버레이 — 뒤로가기 + 보호자 동행 알림 + 턴 안내 배너. 지도 제스처를 막지 않게 box-none. */}
      <SafeAreaView pointerEvents="box-none" style={styles.topSafe} edges={['top']}>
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

        {isGuardianWatching && (
          <View style={styles.watchingBanner}>
            <Text style={styles.watchingText}>🦉 부엉이 동행 중 · 보호자가 위치를 보고 있어요</Text>
          </View>
        )}

        {shareStatus === 'expired' && (
          <View style={styles.shareExpiredBanner}>
            <Text style={styles.shareExpiredText}>위치 공유가 만료됐어요 · 뒤로 가 경로를 다시 시작해 주세요</Text>
          </View>
        )}

        {shareStatus === 'delayed' && (
          <View style={styles.shareDelayedBanner}>
            <Text style={styles.shareDelayedText}>위치 전송이 지연되고 있어요 · 재연결 중…</Text>
          </View>
        )}

        {checkInOpen && (
          <View style={styles.checkInCard}>
            <Text style={styles.checkInTitle}>도착 예정 시간이 지났어요</Text>
            <Text style={styles.checkInDesc}>아직 이동 중이라면 보호자에게 상황을 알려 주세요.</Text>
            <View style={styles.checkInActions}>
              <Pressable
                onPress={handleCheckInNotify}
                accessibilityRole="button"
                style={({ pressed }) => [styles.checkInNotify, pressed && styles.checkInPressed]}
              >
                <Text style={styles.checkInNotifyText}>↗  보호자에게 알리기</Text>
              </Pressable>
              <Pressable
                onPress={() => setCheckInOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="알림 닫기"
                style={({ pressed }) => [styles.checkInClose, pressed && styles.checkInPressed]}
              >
                <Text style={styles.checkInCloseText}>닫기</Text>
              </Pressable>
            </View>
          </View>
        )}

        {currentStep && (
          <View style={styles.turnBanner}>
            <Text style={styles.turnText} numberOfLines={2}>
              {currentStep.description}
            </Text>
          </View>
        )}
      </SafeAreaView>

      {/* 하단 상태바 — 남은 시간·거리 + 공유 + 귀가 완료. */}
      <View pointerEvents="box-none" style={styles.bottomSafe}>
        <View style={[styles.bottomBar, { paddingBottom: spacing(6) + insets.bottom }]}>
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
              style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}
            >
              <Text style={styles.shareButtonText}>↗ 공유</Text>
            </Pressable>
            <Pressable
              onPress={handleArrived}
              accessibilityRole="button"
              style={({ pressed }) => [styles.arriveButton, pressed && styles.pressed]}
            >
              <Text style={styles.arriveButtonText}>⌂ 귀가 완료</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}
