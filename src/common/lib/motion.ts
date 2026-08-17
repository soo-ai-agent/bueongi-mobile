import type { LatLng } from "../types/types";
import { haversineMeters } from "../utils/geo";

/** 두 fix 사이가 이보다 멀면 앱이 잠들었다 깬 것으로 보고 속도를 내지 않는다. */
const MAX_GAP_S: number = 30;

export interface SpeedInput {
  /** OS 가 보고한 속도(m/s). 안드로이드는 속도를 모를 때 0 을 주므로 0 은 "모름"으로 다룬다. */
  reportedMps: number | undefined;
  // 첫 fix 면 직전 위치가 없다.
  previous: LatLng | undefined;
  current: LatLng;
  elapsedS: number;
}

/**
 * 이동 속도(m/s) — OS 값이 있으면 그것을, 없으면 직전 fix 와의 거리·시간으로 낸다.
 *
 * 안드로이드 Location.getSpeed() 는 속도를 모를 때 0.0 을 돌려준다. 그 0 을 그대로 믿으면
 * 걷는 동안에도 "정지"로 판정돼 부엉이가 날갯짓을 하지 않는다 — 그래서 0 이하는 모름으로 보고
 * 좌표 차이로 다시 계산한다.
 */
export function resolveSpeedMps(input: SpeedInput): number {
  if (input.reportedMps !== undefined && input.reportedMps > 0) {
    return input.reportedMps;
  }
  if (!input.previous || input.elapsedS <= 0 || input.elapsedS > MAX_GAP_S) {
    return 0;
  }
  return haversineMeters(input.previous, input.current) / input.elapsedS;
}
