import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { loadSavedPlaces } from "../../common/lib/appData";
import { savedPlaceShortcuts, type SavedPlaceShortcut } from "../components/HomeShortcuts";
import { getCurrentOrigin } from "../../common/lib/location";
import type { LatLng } from "../../common/types/types";
import { notify } from "../../common/lib/notify";
import { useDoubleBackExit } from "../../common/hooks/useDoubleBackExit";

/** 현재 위치를 못 얻었을 때의 지도 중심 — 서울 도심(시청 인근). */
const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };

export interface HomeScreenState {
  here: LatLng;
  hasCurrentLocation: boolean;
  heading: number;
  shortcuts: SavedPlaceShortcut[];
}

// 포커스마다 같은 Alert 가 반복되지 않게 세션당 1회만 알린다.
let homeLocationFailureNotified = false;

export function useHomeScreen(): HomeScreenState {
  // 홈은 스택 뿌리 — 뒤로가기 첫 누름엔 종료 안내 토스트, 2초 안 재누름만 종료.
  useDoubleBackExit();
  // 위치 획득이 실패해도 홈은 그대로 쓸 수 있어야 한다(안전 앱).
  const [here, setHere] = useState<LatLng>(DEFAULT_MAP_CENTER);
  const [hasCurrentLocation, setHasCurrentLocation] = useState(false);
  const [heading, setHeading] = useState(0);
  const [shortcuts, setShortcuts] = useState<SavedPlaceShortcut[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      let headingSubscription: Location.LocationSubscription | false = false;
      void getCurrentOrigin()
        .then((origin) => {
          if (active) {
            setHere(origin);
            setHasCurrentLocation(true);
          }
        })
        .catch((error: Error) => {
          // 기본 중심(서울 도심)으로 폴백하되 실패를 숨기지 않는다 — 조용히 두면 엉뚱한 도시 지도를 정상으로 믿는다.
          // 홈은 포커스마다 재조회하므로 세션당 1회만 알린다.
          if (!homeLocationFailureNotified) {
            homeLocationFailureNotified = true;
            notify.locationError(error.message);
          }
        });
      void loadSavedPlaces().then((savedPlaces) => {
        if (active) {
          setShortcuts(savedPlaceShortcuts(savedPlaces));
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

  return { here, hasCurrentLocation, heading, shortcuts };
}
