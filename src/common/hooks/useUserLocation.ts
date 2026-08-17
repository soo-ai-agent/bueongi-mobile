import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng } from "../types/types";
import { getLastKnownUserLocation, subscribeUserLocation } from "../lib/locationStore";

export interface UserLocationState {
  // 첫 fix 전이고 캐시도 없으면 없다 — 화면이 기본 중심으로 폴백한다.
  position: LatLng | undefined;
  // 측위 실패(권한 거부·신호 없음) 시에만 채워진다.
  error: Error | undefined;
}

/**
 * 화면용 사용자 위치 훅 — 싱글톤 저장소(locationStore)를 구독한다.
 * 화면이 포커스일 때만 구독해, 보이지 않는 화면이 watch 를 붙들지 않는다.
 */
export function useUserLocation(): UserLocationState {
  const [position, setPosition] = useState<LatLng | undefined>(getLastKnownUserLocation());
  const [error, setError] = useState<Error | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      const unsubscribe = subscribeUserLocation({
        onFix: (fix) => {
          setPosition(fix);
          setError(undefined);
        },
        onError: (failure) => setError(failure),
      });
      return unsubscribe;
    }, []),
  );

  return { position, error };
}
