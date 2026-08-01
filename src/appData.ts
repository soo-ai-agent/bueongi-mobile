import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeDestination, SavedPlace, SavedPlaceKey } from './types';
import { isShareExpired, type CreateShareResponse } from './api/share';

/**
 * 공유 네이티브 데이터 저장소 — 웹 appStore(savedPlaces·recentDestinations·selectedDestination)의 RN 이식.
 * async-storage 백엔드(Stage2 storage.ts와 동일 저장소, 이 데이터량엔 SQLite 과함/YAGNI).
 *
 * 검색/경로 화면이 쓰고, **다음 단계 네이티브 Home이 읽는다** — 화면 간 상태 공유의 단일 출처.
 * 저장 실패(용량 등)는 삼키지 않고 persisted=false로 정직하게 돌려준다(거짓 "저장됨" 금지, storage.ts 패턴).
 */

const SAVED_PLACES_KEY: string = 'bueongi-saved-places-v1';
const RECENTS_KEY: string = 'bueongi-recent-destinations-v1';
const SELECTED_DEST_KEY: string = 'bueongi-selected-destination-v1';

/** 최근 목적지 보관 최대 개수(웹 MAX_RECENTS=5보다 넉넉히 — 요구사항 "최대 ~10"). */
export const MAX_RECENTS: number = 10;

/** 자주 가는 장소 슬롯 순서(홈에서 집·학교·회사 순으로 노출). */
export const SAVED_PLACE_KEYS: readonly SavedPlaceKey[] = ['home', 'school', 'work'];

export type SavedPlaces = Record<SavedPlaceKey, SavedPlace>;

const EMPTY_SAVED_PLACE: SavedPlace = { name: null, address: null, lat: null, lng: null };

function emptySavedPlaces(): SavedPlaces {
  return { home: { ...EMPTY_SAVED_PLACE }, school: { ...EMPTY_SAVED_PLACE }, work: { ...EMPTY_SAVED_PLACE } };
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** 저장된 값을 NativeDestination으로 검증(좌표 유한 + 범위). 손상값은 버린다. */
function toDestination(value: unknown): NativeDestination | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const item: Partial<NativeDestination> = value as Partial<NativeDestination>;
  if (
    typeof item.name !== 'string' ||
    typeof item.address !== 'string' ||
    !isFiniteNumber(item.lat) ||
    !isFiniteNumber(item.lng)
  ) {
    return null;
  }
  return { name: item.name, address: item.address, lat: item.lat, lng: item.lng };
}

function normalizeSavedPlace(value: unknown): SavedPlace {
  if (typeof value !== 'object' || value === null) {
    return { ...EMPTY_SAVED_PLACE };
  }
  const place: Partial<SavedPlace> = value as Partial<SavedPlace>;
  return {
    name: typeof place.name === 'string' ? place.name : null,
    address: typeof place.address === 'string' ? place.address : null,
    lat: isFiniteNumber(place.lat) ? place.lat : null,
    lng: isFiniteNumber(place.lng) ? place.lng : null,
  };
}

async function setItem(key: string, value: unknown): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// ---- 자주 가는 장소(집/학교/회사) ----

export async function loadSavedPlaces(): Promise<SavedPlaces> {
  try {
    const raw: string | null = await AsyncStorage.getItem(SAVED_PLACES_KEY);
    if (!raw) {
      return emptySavedPlaces();
    }
    const parsed: Partial<Record<SavedPlaceKey, unknown>> = JSON.parse(raw) as Partial<Record<SavedPlaceKey, unknown>>;
    return {
      home: normalizeSavedPlace(parsed.home),
      school: normalizeSavedPlace(parsed.school),
      work: normalizeSavedPlace(parsed.work),
    };
  } catch {
    return emptySavedPlaces();
  }
}

function savedPlaceFromDestination(place: NativeDestination | null): SavedPlace {
  if (!place) {
    return { ...EMPTY_SAVED_PLACE };
  }
  return { name: place.name, address: place.address, lat: place.lat, lng: place.lng };
}

export interface SetSavedPlaceResult {
  persisted: boolean;
  savedPlaces: SavedPlaces;
}

/** 자주 가는 장소를 설정하거나(place) 해제한다(place=null). persisted로 저장 성공 여부를 정직하게 돌려준다. */
export async function setSavedPlace(key: SavedPlaceKey, place: NativeDestination | null): Promise<SetSavedPlaceResult> {
  const current: SavedPlaces = await loadSavedPlaces();
  const next: SavedPlaces = { ...current, [key]: savedPlaceFromDestination(place) };
  const persisted = await setItem(SAVED_PLACES_KEY, next);
  return { persisted, savedPlaces: next };
}

// ---- 최근 목적지 ----

export async function loadRecentDestinations(): Promise<NativeDestination[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(RECENTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(toDestination).filter((d): d is NativeDestination => d !== null);
  } catch {
    return [];
  }
}

/**
 * 최근 목적지 목록에 방문지를 반영한다(순수 — 저장소 밖에서 테스트 가능).
 * 같은 이름은 중복 없이 맨 앞으로 끌어올리고(최신순), 최대 max개만 보관한다(웹 addRecentDestination 동형).
 */
export function addRecentDestination(
  recents: NativeDestination[],
  dest: NativeDestination,
  max: number = MAX_RECENTS,
): NativeDestination[] {
  return [dest, ...recents.filter((d) => d.name !== dest.name)].slice(0, max);
}

export interface CommitRecentResult {
  persisted: boolean;
  recents: NativeDestination[];
}

/** 실제로 경로를 선택한 목적지를 최근 목적지에 반영·영속한다. */
export async function commitRecentDestination(dest: NativeDestination): Promise<CommitRecentResult> {
  const current: NativeDestination[] = await loadRecentDestinations();
  const next: NativeDestination[] = addRecentDestination(current, dest);
  const persisted = await setItem(RECENTS_KEY, next);
  return { persisted, recents: next };
}

// ---- 현재 선택 목적지 ----

export async function loadSelectedDestination(): Promise<NativeDestination | null> {
  try {
    const raw: string | null = await AsyncStorage.getItem(SELECTED_DEST_KEY);
    if (!raw) {
      return null;
    }
    return toDestination(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** 현재 선택 목적지를 설정하거나(dest) 해제한다(dest=null). */
export async function setSelectedDestination(dest: NativeDestination | null): Promise<boolean> {
  if (!dest) {
    try {
      await AsyncStorage.removeItem(SELECTED_DEST_KEY);
      return true;
    } catch {
      return false;
    }
  }
  return setItem(SELECTED_DEST_KEY, dest);
}

// ---- 진행 중 위치 공유 세션 ----

const ACTIVE_SHARE_KEY: string = 'bueongi-active-share-v1';

/** 저장된 공유 세션 검증 — 필수 문자열 필드가 깨졌으면 버린다(손상값으로 죽은 링크 재사용 방지). */
function toActiveShare(value: unknown): CreateShareResponse | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const share: Partial<CreateShareResponse> = value as Partial<CreateShareResponse>;
  if (
    typeof share.token !== 'string' ||
    typeof share.ownerSecret !== 'string' ||
    typeof share.shareUrl !== 'string' ||
    typeof share.expiresAt !== 'string'
  ) {
    return null;
  }
  return { token: share.token, ownerSecret: share.ownerSecret, shareUrl: share.shareUrl, expiresAt: share.expiresAt };
}

/**
 * 진행 중인 위치 공유 세션을 불러온다 — 앱이 회수/재시작돼도 같은 토큰으로 전송을 재개해,
 * 보호자에게 이미 보낸 링크가 조용히 죽지 않게 한다(웹 activeShare 영속의 RN 이식).
 * 만료됐거나 손상됐으면 null 을 돌려줘, 호출부가 새 링크를 발급하도록 한다(죽은 링크 재사용 방지).
 */
export async function loadActiveShare(): Promise<CreateShareResponse | null> {
  try {
    const raw: string | null = await AsyncStorage.getItem(ACTIVE_SHARE_KEY);
    if (!raw) {
      return null;
    }
    const share: CreateShareResponse | null = toActiveShare(JSON.parse(raw));
    if (!share || isShareExpired(share)) {
      return null;
    }
    return share;
  } catch {
    return null;
  }
}

/** 진행 중 공유 세션을 저장한다(귀가 완료·만료 시 clearActiveShare 로 해제). persisted 로 성공 여부를 정직하게 돌려준다. */
export async function saveActiveShare(share: CreateShareResponse): Promise<boolean> {
  return setItem(ACTIVE_SHARE_KEY, share);
}

/** 진행 중 공유 세션 해제(귀가 완료·중단). 없는 키 삭제는 무해(멱등). */
export async function clearActiveShare(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(ACTIVE_SHARE_KEY);
    return true;
  } catch {
    return false;
  }
}
