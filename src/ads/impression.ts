import Constants from 'expo-constants';

/**
 * 광고 노출 집계 — 광고 자리(전면/네이티브)가 화면에 뜰 때 백엔드에 1건 기록한다.
 * 관리자 페이지의 "광고 호출" 집계(GET /api/admin/ad-stats)가 이 기록을 읽는다.
 * 웹 adTracking.recordAdImpression과 동일 계약: POST /api/ads/impression {placement} (무인증).
 * fire-and-forget — 집계 전송 실패가 사용자 흐름을 막지 않게 조용히 삼킨다.
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { apiBaseUrl?: string };
const API_BASE_URL: string = (extra.apiBaseUrl ?? 'https://localhost:3619').replace(/\/+$/, '');

export type AdPlacement = 'interstitial' | 'native';

export function recordAdImpression(placement: AdPlacement): void {
  fetch(`${API_BASE_URL}/api/ads/impression`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ placement }),
  }).catch(() => {
    // 집계 실패는 무해 — 조용히 무시.
  });
}
