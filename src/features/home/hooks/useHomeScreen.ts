import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { loadSavedPlaces } from "../../../shared/lib/appData";
import {
  savedPlaceShortcuts,
  type SavedPlaceShortcut,
} from "../components/HomeShortcuts";
import { getCurrentOrigin } from "../../../shared/lib/location";
import type { LatLng } from "../../../shared/types/types";

/** 현재 위치를 못 얻었을 때의 지도 중심 — 서울 도심(시청 인근). */
const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };

export interface HomeScreenState {
  here: LatLng;
  hasCurrentLocation: boolean;
  heading: number;
  shortcuts: SavedPlaceShortcut[];
}

export function useHomeScreen(): HomeScreenState {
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
        .catch(() => {
          // 권한 거부·타임아웃 — 기본 중심(서울 도심)을 그대로 쓴다.
        });
      void loadSavedPlaces().then((savedPlaces) => {
        if (active) {
          setShortcuts(savedPlaceShortcuts(savedPlaces));
        }
      });
      void Location.watchHeadingAsync((result) => {
        setHeading(
          result.trueHeading >= 0 ? result.trueHeading : result.magHeading,
        );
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
