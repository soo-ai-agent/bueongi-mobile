import { MapMarkerType } from "../enums/map";

/** 마커 테두리 색. 모든 종류가 값을 갖는다. */
export const MARKER_BORDER: Record<MapMarkerType, string> = {
  [MapMarkerType.CCTV]: "#34d399",
  [MapMarkerType.BELL]: "#f87171",
  [MapMarkerType.STORE]: "#60a5fa",
  [MapMarkerType.POLICE]: "#3b82f6",
  [MapMarkerType.SAFEHOUSE]: "#a78bfa",
  [MapMarkerType.LAMP]: "#fbbf24",
  [MapMarkerType.SECURITY_LAMP]: "#f59e0b",
  [MapMarkerType.PEDESTRIAN_SIGNAL]: "#22d3ee",
  [MapMarkerType.START]: "#475569",
  [MapMarkerType.END]: "#3b82f6",
  [MapMarkerType.CURRENT_LOCATION]: "#34d399",
};

/**
 * 아래 세 표는 **안심시설 종류만** 채운다. 출발·도착·현위치 마커는 눌러도 팝업이 뜨지 않으므로
 * 아이콘·이름·설명이 없고, WebView 는 값이 없으면 기본 점 모양과 빈 문구로 그린다.
 */
export const MARKER_GLYPH: Partial<Record<MapMarkerType, string>> = {
  [MapMarkerType.CCTV]:
    '<path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2"/>',
  [MapMarkerType.BELL]:
    '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  [MapMarkerType.SAFEHOUSE]:
    '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  [MapMarkerType.STORE]:
    '<path d="m2 7 1.5-3h17L22 7"/><path d="M4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7"/><path d="M2 7h20"/>',
  [MapMarkerType.POLICE]:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  [MapMarkerType.LAMP]:
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  [MapMarkerType.SECURITY_LAMP]:
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  [MapMarkerType.PEDESTRIAN_SIGNAL]:
    '<rect x="7" y="2" width="10" height="16" rx="3"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="13" r="1.6"/><path d="M10 22h4"/>',
};

export const MARKER_LABEL: Partial<Record<MapMarkerType, string>> = {
  [MapMarkerType.CCTV]: "CCTV",
  [MapMarkerType.BELL]: "안전 비상벨",
  [MapMarkerType.STORE]: "편의점",
  [MapMarkerType.POLICE]: "지구대·파출소",
  [MapMarkerType.SAFEHOUSE]: "여성안심지킴이집",
  [MapMarkerType.LAMP]: "가로등",
  [MapMarkerType.SECURITY_LAMP]: "보안등",
  [MapMarkerType.PEDESTRIAN_SIGNAL]: "보행신호등",
};

export const MARKER_HINT: Partial<Record<MapMarkerType, string>> = {
  [MapMarkerType.CCTV]: "방범용 CCTV로 사각지대를 줄여 줘요.",
  [MapMarkerType.BELL]: "누르면 인근 관제센터·경찰로 바로 연결돼요.",
  [MapMarkerType.STORE]: "야간에도 도움을 청할 수 있는 거점이에요.",
  [MapMarkerType.POLICE]: "긴급할 때 가장 가까운 도움처예요.",
  [MapMarkerType.SAFEHOUSE]: "지정된 거점이며 방문 전 운영 여부를 확인해 주세요.",
  [MapMarkerType.LAMP]: "어두운 길을 밝혀 줘 야간 시야를 넓혀 줘요.",
  [MapMarkerType.SECURITY_LAMP]: "골목·이면도로를 비추는 방범 조명이에요.",
  [MapMarkerType.PEDESTRIAN_SIGNAL]: "신호가 있는 횡단보도예요. 무단횡단 없이 건널 수 있어요.",
};

/**
 * 지도 앱에서 찾아볼 수 있는 시설 종류 — 팝업이 카카오맵 검색 링크를 준다.
 * 찾아갈 수 있는 가게·기관만 넣는다(운영 여부·영업시간을 확인하러 가는 링크라,
 * CCTV·가로등처럼 방문 대상이 아닌 설비에는 의미가 없다).
 */
export const MARKER_SEARCHABLE: MapMarkerType[] = [
  MapMarkerType.SAFEHOUSE,
  MapMarkerType.STORE,
  MapMarkerType.POLICE,
];
