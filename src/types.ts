/**
 * 앱 공용 데이터·와이어 타입(최하위 leaf) — 화면·API 클라이언트·저장소가 함께 쓴다.
 * 다른 모듈을 import하지 않는다(단방향 의존: types ← {api, appData, screens, navigationTypes}).
 * 필드명은 웹앱 계약(src/types/*)·백엔드 응답과 동형이라 리네임 금지.
 */

/** WGS84 좌표. 백엔드/외부 API 와이어 계약과 동형. */
export interface LatLng {
  lat: number;
  lng: number;
}

/** 검색·선택된 목적지(경로 안내 대상). 백엔드 PlaceItem 계약과 동형. */
export interface NativeDestination {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

/** 자주 가는 장소 슬롯. 웹 appStore SavedPlaceKey와 동일. */
export type SavedPlaceKey = 'home' | 'school' | 'work';

/** 자주 가는 장소 1건. 미설정/구버전 저장값이면 각 필드가 null일 수 있다(웹 SavedPlace와 동형). */
export interface SavedPlace {
  name: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
}

// --- 경로 응답 와이어 타입(백엔드 안심 라우팅 /api/routes/safe-compare 응답과 동형) ---

/** 경로 유형. */
export type RouteType = 'safe' | 'main' | 'fast';

/**
 * 단계별 길안내 지점(백엔드 safe-compare 응답 steps 동형, client-tmap NavStep 계약).
 * 길안내(Navigation) 화면의 턴 안내·남은 거리/시간 합산에 사용한다. 필드명은 계약 그대로라 리네임 금지.
 */
export interface NavStep {
  index: number;
  lat: number;
  lng: number;
  /** "150m 이동 후 좌회전" 등 안내 문구. */
  description: string;
  /** 11=직진 12=좌회전 13=우회전 14=U턴 211=출발 212=도착 등. */
  turnType: number;
  /** 이 지점→다음 지점 거리(m). */
  distanceM: number;
  /** 이 지점→다음 지점 시간(s). */
  timeS: number;
  /** 'SP'=출발, 'EP'=도착, 'GP'=경유 등. */
  pointType: string;
}

/** 경로 태그 색 변형(폴백 경로의 성격 표기용). */
export type RouteTagVariant = 'default' | 'mint' | 'blue' | 'yellow' | 'outline';

export interface RouteOptionTag {
  text: string;
  variant: RouteTagVariant;
}

/** 지도에 표시하는 POI 종류. 백엔드 markers 응답의 type 필드와 동형. */
export type RouteMapPoiType = 'cctv' | 'bell' | 'store' | 'police' | 'safehouse' | 'lamp' | 'start' | 'end';

/** 경로 주변 POI(백엔드 markers 응답 동형). lat/lng 둘 다 있을 때만 실지도에 마커로 표시된다. */
export interface RouteMapPoi {
  type: RouteMapPoiType;
  /** MapMock 폴백용 화면 백분율 좌표(0-100). */
  x: number;
  y: number;
  lat?: number;
  lng?: number;
  name?: string;
  purpose?: string;
  cameraCount?: number;
  address?: string;
  phone?: string;
}

/** 안전 점수 근거(백엔드 ScoreBreakdown 동형). */
export interface RouteScoreBreakdown {
  routeKm: number;
  cctvDensity: number;
  lampDensity: number;
  bellDensity: number;
  safehouseCount: number;
  policeCount: number;
  /** 안심귀갓길 겹침 비율(0~1). */
  safePathOverlap: number;
}

/** 데이터 출처/기준일. 실데이터(safe-compare) 응답에만 존재. */
export interface RouteProvenance {
  /** 'live' 등 산출 종류. */
  kind: string;
  /** 시설 데이터 기준일 "YYYY.MM". 미상이면 없음. */
  basedOn?: string;
  /** 원천 표기(예: "공공데이터포털·서울 열린데이터광장"). */
  origin: string;
}

/**
 * 경로 후보 1건. 안심 라우팅 응답은 안전점수 내림차순이며 path/steps/score/markers/breakdown/provenance를 포함한다.
 * (단계별 길안내 steps는 네이티브 길안내(Navigation) 화면의 턴 안내·남은 거리/시간 합산에 사용한다.)
 */
export interface RouteOption {
  id: string;
  name: string;
  time: string;
  dist: string;
  desc: string;
  tags: RouteOptionTag[];
  type: RouteType;
  /** 보행자 경로 상세 좌표열(WGS84). 지도 Polyline에 직접 사용. */
  path?: LatLng[];
  /** 단계별 길안내 지점. 길안내 화면의 좌/우회전 안내·잔여 거리/시간 합산에 사용. */
  steps?: NavStep[];
  /** 백엔드 안심점수(0~100). */
  score?: number;
  /** 회랑 내 안심 시설 + 출발/도착 마커. */
  markers?: RouteMapPoi[];
  breakdown?: RouteScoreBreakdown;
  provenance?: RouteProvenance;
}
