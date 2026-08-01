import { useRef } from 'react';
import type { LatLng, NativeDestination, RouteOption, RouteType } from './types';
import { projectOntoPath } from './geo';
import { pickRerouteRoute } from './routeProgress';
import { fetchSafeRoutes } from './api/routes';

/**
 * 경로 이탈 감지·자동 재탐색 유스케이스 훅 — 웹 `features/route/hooks/useOffRouteReroute.ts`의 RN 이식.
 * 연속 이탈 카운트·진행 중 여부·쿨다운(ref)과 안심 라우팅 재호출을 소유하고, GPS fix마다 호출할
 * onGeoFix(current)를 돌려준다. 반환 함수는 참조가 안정적이라 watchPositionAsync 콜백(마운트 1회 구독)에서
 * 그대로 써도 최신 파라미터를 ref로 읽는다. 화면 반영(경로 갱신·안내)은 호출부의 콜백 prop이 담당한다.
 */

/** 경로선에서 이만큼(m) 벗어나면 이탈로 본다 — GPS 오차(도심 10~30m)보다 넉넉하게. */
const OFF_ROUTE_METERS: number = 40;
/** 연속 N회 이탈 판정 시에만 재탐색 — 단발 GPS 튐(스파이크) 오탐 방지. */
const OFF_ROUTE_CONSECUTIVE: number = 2;
/** 재탐색(성공·실패 무관) 후 이 시간 동안은 다시 시도하지 않는다 — API 연타 방지. */
const REROUTE_COOLDOWN_MS: number = 20_000;

export interface OffRouteRerouteParams {
  /** 진행 중 안심귀가 여부 — trip 없이는 이탈을 판정하지 않는다(예시 경로 가짜 재탐색 방지). */
  isTripActive: boolean;
  destination: NativeDestination | null;
  /** 현재 안내 중인 경로선. 2점 미만이면 판정하지 않는다. */
  routePath: LatLng[] | undefined;
  /** 현재 안내 중인 경로 유형 — 재탐색 후보 선택 기준. */
  currentType: RouteType;
  /** 재탐색 성공 — 새 경로와 재탐색 기준 위치(새 출발지)를 화면에 반영한다. */
  onRerouted: (next: RouteOption, current: LatLng) => void;
  /** 재탐색 실패(경로 없음·요청 실패) — 기존 경로 유지 안내. */
  onRerouteFailed: () => void;
}

export function useOffRouteReroute(params: OffRouteRerouteParams): (current: LatLng) => void {
  // watchPositionAsync 콜백(오래된 클로저)에서도 최신 경로·목적지·콜백을 보도록 매 렌더 최신 파라미터를 담는다.
  const paramsRef = useRef(params);
  paramsRef.current = params;

  // 경로 이탈 재탐색 상태 — 연속 이탈 카운트/진행 중 여부/마지막 시도 시각(쿨다운).
  const offRouteCountRef = useRef(0);
  const reroutingRef = useRef(false);
  const lastRerouteAtRef = useRef(0);

  const onGeoFixRef = useRef<((current: LatLng) => void) | null>(null);
  if (onGeoFixRef.current === null) {
    onGeoFixRef.current = (current: LatLng) => {
      const { isTripActive, destination, routePath, currentType, onRerouted, onRerouteFailed } = paramsRef.current;
      // 실경로가 있고(trip 진행 중) 목적지 좌표가 있을 때만 이탈을 판정한다.
      if (!isTripActive || !destination || !routePath || routePath.length < 2) {
        offRouteCountRef.current = 0;
        return;
      }
      const proj = projectOntoPath(routePath, current);
      if (!proj) {
        return;
      }
      if (proj.distanceM <= OFF_ROUTE_METERS) {
        offRouteCountRef.current = 0;
        return;
      }
      offRouteCountRef.current += 1;
      if (offRouteCountRef.current < OFF_ROUTE_CONSECUTIVE) {
        return;
      }
      if (reroutingRef.current || Date.now() - lastRerouteAtRef.current < REROUTE_COOLDOWN_MS) {
        return;
      }

      reroutingRef.current = true;
      void (async () => {
        try {
          // 현재 위치를 새 출발지로 안심 경로를 다시 요청한다(기존 safe-compare 계약 재사용).
          const routes: RouteOption[] = await fetchSafeRoutes(current, destination);
          const next: RouteOption | null = pickRerouteRoute(routes, currentType);
          if (next) {
            onRerouted(next, current);
          } else {
            onRerouteFailed();
          }
        } catch {
          onRerouteFailed();
        } finally {
          offRouteCountRef.current = 0;
          lastRerouteAtRef.current = Date.now();
          reroutingRef.current = false;
        }
      })();
    };
  }
  return onGeoFixRef.current;
}
