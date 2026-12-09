import { MapMarkerType } from "../../common/enums/map";
import { colors } from "../../common/lib/theme";

// https://developer.mozilla.org/en-US/docs/Web/CSS/filter
export const MAP_TILE_DARK_FILTER: string = "invert(0.92) hue-rotate(200deg) saturate(0.7) brightness(0.95)";

export const MARKER_BORDER: Record<MapMarkerType, string> = {
  [MapMarkerType.CCTV]: colors.success,
  [MapMarkerType.BELL]: colors.lightRed,
  [MapMarkerType.STORE]: colors.blue,
  [MapMarkerType.POLICE]: colors.blueDark,
  [MapMarkerType.SAFEHOUSE]: colors.purple,
  [MapMarkerType.LAMP]: colors.orangeLight,
  [MapMarkerType.SECURITY_LAMP]: colors.orange,
  [MapMarkerType.START]: colors.outline,
  [MapMarkerType.END]: colors.primary,
  [MapMarkerType.CURRENT_LOCATION]: colors.primary,
};

type SafetySpotPopupTable = Partial<Record<MapMarkerType, string>>;

export const MARKER_ICON_SVG: SafetySpotPopupTable = {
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
};

export const MARKER_LABEL: SafetySpotPopupTable = {
  [MapMarkerType.CCTV]: "CCTV",
  [MapMarkerType.BELL]: "안전 비상벨",
  [MapMarkerType.STORE]: "편의점",
  [MapMarkerType.POLICE]: "지구대·파출소",
  [MapMarkerType.SAFEHOUSE]: "여성안심지킴이집",
  [MapMarkerType.LAMP]: "가로등",
  [MapMarkerType.SECURITY_LAMP]: "보안등",
};

export const MARKER_HINT: SafetySpotPopupTable = {
  [MapMarkerType.CCTV]: "방범용 CCTV로 사각지대를 줄여 줘요.",
  [MapMarkerType.BELL]: "누르면 인근 관제센터·경찰로 바로 연결돼요.",
  [MapMarkerType.STORE]: "야간에도 도움을 청할 수 있는 거점이에요.",
  [MapMarkerType.POLICE]: "긴급할 때 가장 가까운 도움처예요.",
  [MapMarkerType.SAFEHOUSE]: "지정된 거점이며 방문 전 운영 여부를 확인해 주세요.",
  [MapMarkerType.LAMP]: "어두운 길을 밝혀 줘 야간 시야를 넓혀 줘요.",
  [MapMarkerType.SECURITY_LAMP]: "골목·이면도로를 비추는 방범 조명이에요.",
};

export const MARKER_SEARCHABLE: MapMarkerType[] = [
  MapMarkerType.SAFEHOUSE,
  MapMarkerType.STORE,
  MapMarkerType.POLICE,
];
