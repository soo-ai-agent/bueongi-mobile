import Constants from 'expo-constants';
import type { NativeDestination } from '../types';

/**
 * 장소검색 API 클라이언트 — 백엔드 `/api/places/search?keyword=`를 호출한다.
 * 네이티브는 Kakao JS SDK(웹 폴백 체인의 1순위)를 못 쓰므로, 웹 placeSearch 체인의 **백엔드 경로**를 직접 쓴다
 * (백엔드는 KAKAO_REST_API_KEY로 실검색, 없으면 로컬 카탈로그). 응답 계약: PlaceItem{name,address,lat,lng}[].
 *
 * apiBaseUrl(app.json extra) + `/api/...`. dev에서는 vite(3619)가 /api를 백엔드(8119)로 프록시하므로
 * apiBaseUrl=webAppUrl이면 same-origin으로 닿는다. 실기기에서는 localhost 대신 개발 PC의 LAN 주소가 필요하다.
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { apiBaseUrl?: string };
const API_BASE_URL: string = extra.apiBaseUrl ?? 'https://localhost:3619';

export const PLACE_SEARCH_PATH: string = '/api/places/search';

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidCoordinate(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/** 백엔드 PlaceItem을 NativeDestination으로 변환. 필수 필드·좌표 범위 검증 실패면 null(버림). */
function toDestination(value: unknown): NativeDestination | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const item: Partial<NativeDestination> = value as Partial<NativeDestination>;
  if (
    typeof item.name !== 'string' ||
    typeof item.address !== 'string' ||
    !isFiniteNumber(item.lat) ||
    !isFiniteNumber(item.lng) ||
    !isValidCoordinate(item.lat, item.lng)
  ) {
    return null;
  }
  return { name: item.name, address: item.address, lat: item.lat, lng: item.lng };
}

/** 같은 장소(이름+좌표 동일) 중복 제거 — 첫 등장 순서 유지(웹 dedupePlaces 동형). */
export function dedupeDestinations(places: NativeDestination[]): NativeDestination[] {
  const seen: Set<string> = new Set<string>();
  const out: NativeDestination[] = [];
  for (const place of places) {
    const key: string = `${place.name}|${place.lat},${place.lng}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(place);
  }
  return out;
}

/**
 * 키워드로 장소를 검색한다. 성공 시 결과 배열(무결과면 빈 배열),
 * 네트워크·HTTP 오류면 throw(호출부가 에러 상태 + 재시도로 안내한다 — 가짜 카탈로그 폴백 없음).
 */
export async function searchPlaces(keyword: string, signal?: AbortSignal): Promise<NativeDestination[]> {
  const trimmed: string = keyword.trim();
  if (!trimmed) {
    return [];
  }
  const url: string = `${API_BASE_URL}${PLACE_SEARCH_PATH}?keyword=${encodeURIComponent(trimmed)}`;
  const response: Response = await fetch(url, { method: 'GET', headers: { Accept: 'application/json' }, signal });
  if (!response.ok) {
    throw new Error(`Place search failed (${response.status})`);
  }
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error('Place search response must be an array');
  }
  const parsed: NativeDestination[] = payload.map(toDestination).filter((place): place is NativeDestination => place !== null);
  return dedupeDestinations(parsed);
}
