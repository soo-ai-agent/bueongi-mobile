import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";

export interface ActiveRouteSelection {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

// 경로 좌표열·단계 목록은 URL 파라미터로 나르기엔 크다 — 이동 직전에 담고 다음 화면이 꺼낸다.
let selection: ActiveRouteSelection | undefined;

export function setActiveRouteSelection(next: ActiveRouteSelection): void {
  selection = next;
}

export function getActiveRouteSelection(): ActiveRouteSelection | undefined {
  return selection;
}
