import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { loadSavedPlaceSlots } from "../../common/lib/appData";
import { savedPlaceShortcuts } from "../components/HomeShortcuts";
import type { SavedPlaceSlot } from "../../common/types/types";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import type { LatLng } from "../../common/types/types";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { getOriginErrorMessage } from "../../common/lib/location";
import { useDoubleBackExit } from "../../common/hooks/useDoubleBackExit";

/** 현재 위치를 못 얻었을 때의 지도 중심 — 서울 도심(시청 인근). */
const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };
/** 이 시간 안에 첫 위치가 안 오면 "못 잡았다"로 알린다(권한은 있는데 신호가 없는 조용한 실패 대비). */
const NO_FIX_TIMEOUT_MS: number = 12_000;

export interface HomeScreenState {
  here: LatLng;
  hasCurrentLocation: boolean;
  heading: number;
  /** 걷는 중인지 — 지도 부엉이가 이때만 날갯짓하고 방향 삼각형을 띄운다. */
  isMoving: boolean;
  shortcuts: SavedPlaceSlot[];
}

// 포커스마다 같은 Alert 가 반복되지 않게 세션당 1회만 알린다.
let homeLocationFailureNotified = false;

export function useHomeScreen(): HomeScreenState {
  // 홈은 스택 뿌리 — 뒤로가기 첫 누름엔 종료 안내 토스트, 2초 안 재누름만 종료.
  useDoubleBackExit();
  // 위치는 싱글톤 저장소 구독 — 캐시로 즉시 중심을 잡고 이어지는 fix 로 따라간다.
  // 위치 획득이 실패해도 홈은 그대로 쓸 수 있어야 한다(안전 앱).
  const { position, isMoving, error } = useUserLocation();
  const [heading, setHeading] = useState(0);
  const [shortcuts, setShortcuts] = useState<SavedPlaceSlot[]>([]);

  useEffect(() => {
    // 기본 중심(서울 도심)으로 폴백하되 실패를 숨기지 않는다 — 조용히 두면 엉뚱한 도시 지도를 정상으로 믿는다.
    if (error && !homeLocationFailureNotified) {
      homeLocationFailureNotified = true;
      notify.locationError(getOriginErrorMessage(error));
    }
  }, [error]);

  // 무응답 워치독 — 권한도 통과하고 에러도 없는데 첫 위치가 영영 안 오는 경우(실내·GPS 미지원 기기·
  // 에뮬레이터)를 조용히 넘기지 않는다. 위치가 오면 타이머가 해제된다.
  useEffect(() => {
    if (position || homeLocationFailureNotified) {
      return;
    }
    const watchdog = setTimeout(() => {
      if (!homeLocationFailureNotified) {
        homeLocationFailureNotified = true;
        notify.locationError(LocationResultMessages.TRACKING_FAILED);
      }
    }, NO_FIX_TIMEOUT_MS);
    return () => clearTimeout(watchdog);
  }, [position]);

  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      let headingSubscription: Location.LocationSubscription | false = false;
      void loadSavedPlaceSlots().then((slots) => {
        if (active) {
          setShortcuts(savedPlaceShortcuts(slots));
        }
      });
      void Location.watchHeadingAsync((result) => {
        setHeading(result.trueHeading >= 0 ? result.trueHeading : result.magHeading);
      })
        .then((subscription) => {
          if (active) {
            headingSubscription = subscription;
            return;
          }
          subscription.remove();
        })
        .catch(() => {});
      return () => {
        active = false;
        if (headingSubscription) {
          headingSubscription.remove();
        }
      };
    }, []),
  );

  return {
    here: position ?? DEFAULT_MAP_CENTER, hasCurrentLocation: position !== undefined, heading,
    isMoving, shortcuts
  };
}
