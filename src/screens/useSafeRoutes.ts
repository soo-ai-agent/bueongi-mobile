import { useEffect, useState } from 'react';
import { fetchSafeRoutes } from '../api/routes';
import type { LatLng, NativeDestination, RouteOption } from '../types';

export interface SafeRoutesState {
  routeOptions: RouteOption[];
  routesLoading: boolean;
  /** null = 에러 없음. 문자열 = 사용자에게 보여줄 에러 안내(재시도 유도). */
  routesError: string | null;
  /** 재시도 — 같은 출발/목적지로 경로 요청을 다시 태운다. */
  reload: () => void;
}

/**
 * 안심 경로 비교 유스케이스 훅 — 출발/목적지가 준비되면 백엔드 안심 라우팅을 호출하고
 * 결과·로딩·에러를 관리한다. UI(RouteComparisonScreen)는 이 상태만 읽고, 호출(api/routes)은 여기로 내렸다.
 * origin/destination 이 없거나 좌표가 무효(canRequestRoute=false)면 요청하지 않는다.
 */
export function useSafeRoutes(
  origin: LatLng | null,
  destination: NativeDestination | null,
  canRequestRoute: boolean,
): SafeRoutesState {
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([]);
  const [routesLoading, setRoutesLoading] = useState(false);
  const [routesError, setRoutesError] = useState<string | null>(null);
  // 재시도 트리거 — 값이 바뀌면 경로 요청 effect가 다시 실행된다.
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!origin || !destination || !canRequestRoute) {
      setRouteOptions([]);
      setRoutesLoading(false);
      setRoutesError(null);
      return;
    }

    const controller: AbortController = new AbortController();
    let active: boolean = true;
    setRouteOptions([]);
    setRoutesLoading(true);
    setRoutesError(null);

    fetchSafeRoutes(origin, destination, { safetyPreference: 'safe', signal: controller.signal })
      .then((routes) => {
        if (!active) {
          return;
        }
        setRouteOptions(routes);
        if (routes.length === 0) {
          setRoutesError('경로를 찾지 못했어요. 잠시 후 다시 시도해 주세요.');
        }
      })
      .catch((error) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        console.warn('[경로 비교 실패]', error);
        setRouteOptions([]);
        setRoutesError('경로를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.');
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setRoutesLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [origin, destination, canRequestRoute, reloadNonce]);

  const reload = (): void => setReloadNonce((n) => n + 1);

  return { routeOptions, routesLoading, routesError, reload };
}
