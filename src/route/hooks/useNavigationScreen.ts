import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Linking, Share } from "react-native";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import type { MapMarker } from "../../common/types/map";
import {
  ArrivalConfirmMessages, EmergencyResultMessages, ShareResultMessages
} from "../../common/enums/messages";
import { notify } from "../../common/lib/notify";
import { showConfirm } from "../../common/lib/confirmDialog";
import { sanitizePhone } from "../../common/utils/contactValidation";
import { loadContacts, type EmergencyContact } from "../../common/lib/storage";
import { type LatLng, type NativeDestination, type RouteOption } from "../../common/types/types";
import { haversineMeters, pathLengthMeters, remainingPath } from "../../common/utils/geo";
import { computeRouteRemaining, formatDistanceKo, parseEtaMinutes } from "../lib/routeProgress";
import { useOffRouteReroute } from "./useOffRouteReroute";
import { preloadInterstitial, showInterstitial } from "../../common/lib/ads/interstitial";
import { expectedArrivalAt, msUntilCheckIn } from "../lib/arrivalCheckIn";
import { ShareStatus, useShareSession } from "../../share/hooks/useShareSession";
import { MapMarkerType } from "../../common/enums/map";
import { useNavigationGps } from "./useNavigationGps";

const ARRIVAL_METERS: number = 30;
const ARRIVAL_CONFIRM_SAMPLES: number = 2;

function composeRunningLateMessage(destinationName: string, shareUrl: string): string {
  const where: string = destinationName.trim() || "목적지";
  const text: string = `[부엉이 안심귀가] ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url = shareUrl.trim();
  return url ? `${text}\n${url}` : text;
}

const EMERGENCY_NUMBER: string = "112";
const NO_CONTACT: EmergencyContact = { id: 0, name: "", phone: "" };

export interface NavigationScreenParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export interface NavigationScreenNavigation {
  goToArrived: (destinationName: string) => void;
  goToEmergencyContacts: () => void;
  leave: () => void;
}

export interface NavigationScreenState {
  livePosition: LatLng;
  heading: number;
  /** 진행 방위(도) — 지도 방향 빔. 멈춰 있거나 알 수 없으면 없음. */
  courseDeg: number | undefined;
  mapCenter: LatLng;
  mapMarkers: MapMarker[];
  /** 경로 상세 좌표열이 없으면 직선으로 그린다. */
  displayPath: LatLng[] | undefined;
  minutesLeft: number;
  distanceText: string;
  /** 다음 안내 문구 — 단계 정보가 없는 경로(폴백)면 빈 문자열이라 화면이 안내를 그리지 않는다. */
  guideText: string;
  /** 다음 안내 지점까지 남은 거리 표기. guideText 가 비면 함께 빈다. */
  guideDistanceText: string;
  checkInOpen: boolean;
  closeCheckIn: () => void;
  poiCardHeight: number;
  changePoiCardHeight: (height: number) => void;
  isGuardianWatching: boolean;
  shareStatus: ShareStatus;
  primaryContact: EmergencyContact;
  /** 미등록이면 긴급 시트가 '보호자 등록하기'로 바뀐다. */
  hasPrimaryContact: boolean;
  emergencyOpen: boolean;
  openEmergency: () => void;
  closeEmergency: () => void;
  is112ConfirmOpen: boolean;
  open112Confirm: () => void;
  close112Confirm: () => void;
  handleArrived: () => void;
  /** 중도 종료(뒤로가기 확인 후) — 공유를 끝내고 화면을 나간다. */
  handleExit: () => void;
  /** 귀가 완료 버튼 — 확인 팝업을 거쳐 handleArrived 로 이어진다. */
  confirmArrived: () => void;
  handleCall112: () => Promise<void>;
  handleCallGuardian: () => Promise<void>;
  handleRegisterContact: () => void;
  handleShareLink: () => Promise<void>;
  handleCheckInNotify: () => Promise<void>;
}

export function useNavigationScreen(
  params: NavigationScreenParams,
  navigation: NavigationScreenNavigation,
): NavigationScreenState {
  const { route: initialRoute, origin, destination } = params;
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [timeLeft, setTimeLeft] = useState(() => parseEtaMinutes(initialRoute.time, 24));
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [is112ConfirmOpen, setIs112ConfirmOpen] = useState(false);
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact>(NO_CONTACT);
  // 시설 팝업(WebView)의 실측 높이 — 열려 있는 동안 상단 배너들을 그 아래로 밀어 겹침을 막는다.
  const [poiCardHeight, setPoiCardHeight] = useState(0);

  const closeCheckIn = (): void => {
    setCheckInOpen(false);
  };

  const changePoiCardHeight = (height: number): void => {
    setPoiCardHeight(height);
  };

  const openEmergency = (): void => {
    setIs112ConfirmOpen(false);
    setEmergencyOpen(true);
  };

  const closeEmergency = (): void => {
    setEmergencyOpen(false);
    setIs112ConfirmOpen(false);
  };

  const open112Confirm = (): void => {
    setIs112ConfirmOpen(true);
  };

  const close112Confirm = (): void => {
    setIs112ConfirmOpen(false);
  };
  const navStartedAtRef = useRef(Date.now());
  const [initialEtaMin] = useState(() => parseEtaMinutes(initialRoute.time, 24));

  const destinationPoint: LatLng = useMemo<LatLng>(
    () => ({ lat: destination.lat, lng: destination.lng }),
    [destination],
  );
  const steps = routeOption.steps;
  const routePath = routeOption.path;
  const safetySpotMarkers = useMemo(
    () =>
      routeOption.markers.filter(
        (marker) => marker.type !== MapMarkerType.START && marker.type !== MapMarkerType.END,
      ),
    [routeOption],
  );
  const arrivedRef = useRef(false);
  const arrivalStreakRef = useRef(0);
  const progressIndexRef = useRef(0);
  // 단계 리셋은 아래 GPS 훅이 소유한다 — 훅 생성 순서(이탈 훅 → GPS 훅) 때문에 ref 로 배선한다.
  const resetStepIndexRef = useRef<() => void>(() => {});
  const onOffRouteGeoFix = useOffRouteReroute({
    isTripActive: true,
    destination,
    routePath,
    currentType: routeOption.type,
    onRerouted: (next, current) => {
      setRouteOption(next);
      setRouteOrigin(current);
      progressIndexRef.current = 0;
      resetStepIndexRef.current();
      setTimeLeft((prev) => parseEtaMinutes(next.time, prev));
    },
    onRerouteFailed: () => {
      console.warn("[길안내] 경로 재탐색 실패 — 기존 경로 유지");
    },
  });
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
    let active: boolean = true;
    void loadContacts().then((contacts) => {
      if (active && contacts.length > 0) {
        setPrimaryContact(contacts[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  // 실시간 GPS 추적(위치·방위·단계 전진·권한 알림)은 단일책임 훅이 소유한다.
  const { livePosition, heading, courseDeg, currentStepIdx, resetStepIndex } = useNavigationGps({
    initialPosition: origin, steps, onGeoFix: onOffRouteGeoFix
  });
  resetStepIndexRef.current = resetStepIndex;

  // 다음 안내 지점 — 단계 전진 판정이 steps[currentStepIdx + 1] 도달로 이뤄지므로 그 지점이 다음 지시다.
  const nextStep = steps[currentStepIdx + 1] ?? steps[currentStepIdx];
  const guideText: string = nextStep ? nextStep.description.trim() : "";
  const guideDistanceText: string = nextStep
    ? formatDistanceKo(haversineMeters(livePosition, { lat: nextStep.lat, lng: nextStep.lng }))
    : "";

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
  // 되돌아가지 않게 직전 구간을 되먹인다 — GPS 가 흔들릴 때마다 선이 늘었다 줄었다 한다.
  const remainingPoints = useMemo<LatLng[] | undefined>(() => {
    if (!routePath || routePath.length < 2) {
      return undefined;
    }
    const remaining = remainingPath(routePath, livePosition, progressIndexRef.current);
    progressIndexRef.current = remaining.segmentIndex;
    return remaining.points;
  }, [routePath, livePosition]);
  const pathRemainingM: number = remainingPoints ? pathLengthMeters(remainingPoints) : 0;
  // 경로 전체 합계 — 남은 거리를 시간으로 환산할 평균 보행 페이스의 근거.
  const routeTotal = useMemo(
    () =>
      steps.reduce(
        (acc, step) => ({ distanceM: acc.distanceM + step.distanceM, timeS: acc.timeS + step.timeS }),
        { distanceM: 0, timeS: 0 },
      ),
    [steps],
  );
  const { distanceM: remainingDistanceM, timeS: remainingTimeS } = computeRouteRemaining(
    pathRemainingM,
    { distanceM: stepRemaining.dist, timeS: stepRemaining.time },
    routeTotal,
  );
  const displayPath: LatLng[] | undefined = remainingPoints ?? routePath;
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [
      {
        lat: routeOrigin.lat, lng: routeOrigin.lng, type: MapMarkerType.START
      },
      {
        lat: destination.lat, lng: destination.lng, type: MapMarkerType.END
      },
    ];
    if (livePosition) {
      markers.push({
        lat: livePosition.lat, lng: livePosition.lng, type: MapMarkerType.CURRENT_LOCATION
      });
    }
    for (const safetySpot of safetySpotMarkers) {
      markers.push({
        lat: safetySpot.lat, lng: safetySpot.lng, type: safetySpot.type, name: safetySpot.name,
        purpose: safetySpot.purpose, cameraCount: safetySpot.cameraCount,
        address: safetySpot.address, phone: safetySpot.phone
      });
    }
    return markers;
  }, [routeOrigin, destination, livePosition, safetySpotMarkers]);

  const mapCenter: LatLng = livePosition ?? routeOrigin ?? destinationPoint;

  const distanceText: string =
    remainingDistanceM > 0 ? formatDistanceKo(remainingDistanceM) : routeOption.dist;
  const minutesLeft: number =
    remainingTimeS > 0 ? Math.max(1, Math.round(remainingTimeS / 60)) : timeLeft;
  const {
    shareUrl, shareStatus, isGuardianWatching, confirmBackgroundSharing, endShareSession
  } = useShareSession(
    livePosition,
    remainingDistanceM,
    remainingTimeS,
    initialEtaMin,
  );

  const handleArrived = useCallback(() => {
    if (arrivedRef.current) {
      return;
    }
    arrivedRef.current = true;
    endShareSession();
    setCheckInOpen(false);
    navigation.goToArrived(destination.name);
  }, [destination.name, endShareSession, navigation]);

  // 사용자가 안내를 중도 종료하는 경로 — 공유도 함께 끝낸다(종료 확인 문구가 그렇게 약속한다).
  // 안내가 끝나는 자연스러운 전환점이라 이때 전면 광고를 띄운다(안내 중에는 절대 띄우지 않는다).
  const handleExit = useCallback(() => {
    endShareSession();
    showInterstitial();
    navigation.leave();
  }, [endShareSession, navigation]);

  // 귀가 완료 버튼 — 오터치로 안내·공유가 끝나지 않게 확인을 거친다(도착 자동 감지는 확인 없이 그대로).
  const confirmArrived = useCallback(() => {
    void showConfirm({
      icon: "🏠",
      title: ArrivalConfirmMessages.TITLE,
      body: ArrivalConfirmMessages.BODY,
      confirmText: ArrivalConfirmMessages.CONFIRM,
      cancelText: ArrivalConfirmMessages.CANCEL,
      destructive: false,
    }).then((confirmed) => {
      if (confirmed) {
        handleArrived();
      }
    });
  }, [handleArrived]);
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
    const target: number = expectedArrivalAt(navStartedAtRef.current, initialEtaMin);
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
      notify.sharePreparing(ShareResultMessages.LINK_PREPARING);
      return;
    }
    try {
      await Share.share({ message: url });
    } catch {
      notify.shareFailed(ShareResultMessages.SHEET_FAILED);
      return;
    }
    // 보낸 다음에 묻는다 — 이 시점이라야 "누구에게 계속 보낼지"가 사용자에게 분명하다.
    await confirmBackgroundSharing();
  };
  const callPhone = async (phone: string): Promise<void> => {
    try {
      await Linking.openURL(`tel:${sanitizePhone(phone)}`);
    } catch {
      notify.callFailed(EmergencyResultMessages.CALL_FAILED);
    }
  };
  // 발신 후에도 시트는 열어 둔다 — 통화 앱에서 돌아왔을 때 바로 다시 도움을 청할 수 있어야 한다.
  const handleCall112 = async (): Promise<void> => {
    setIs112ConfirmOpen(false);
    await callPhone(EMERGENCY_NUMBER);
  };
  const handleCallGuardian = async (): Promise<void> => {
    await callPhone(primaryContact.phone);
  };
  const handleRegisterContact = (): void => {
    setEmergencyOpen(false);
    navigation.goToEmergencyContacts();
  };
  const handleCheckInNotify = async () => {
    try {
      await Share.share({
        message: composeRunningLateMessage(destination.name, shareUrl),
      });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
    setCheckInOpen(false);
  };

  return {
    livePosition, heading, courseDeg, mapCenter, mapMarkers, displayPath, minutesLeft,
    distanceText,
    guideText, guideDistanceText,
    checkInOpen, closeCheckIn, poiCardHeight, changePoiCardHeight, isGuardianWatching, shareStatus,
    primaryContact, hasPrimaryContact: primaryContact.phone.length > 0, emergencyOpen,
    openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm, close112Confirm, handleArrived,
    handleExit, confirmArrived, handleCall112, handleCallGuardian, handleRegisterContact,
    handleShareLink,
    handleCheckInNotify
  };
}
