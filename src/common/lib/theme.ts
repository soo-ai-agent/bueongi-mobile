export const colors = {
  bg: "#0f172a",
  bgElevated: "#1e293b",
  panel: "#334155",
  panelSoft: "#475569",
  text: "#f8fafc",
  textDim: "#94a3b8",
  textMuted: "#64748b",
  primary: "#10b981",
  primaryInk: "#052e2b",
  blue: "#60a5fa",
  amber: "#fbbf24",
  rose: "#fb7185",
  danger: "#ef4444",
  dangerSoft: "#fee2e2",
  border: "#334155",
};

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  full: 999,
};
export function spacing(step: number): number {
  return step * 4;
}

/**
 * 지도 위 상단 컨트롤(뒤로가기 등) 아래에서 시설 팝업이 시작하도록 하는 오프셋.
 * 헤더 paddingTop 12 + 버튼 44 + 여백 8 — 팝업을 쓰는 화면(길안내·상세·비교)의 헤더 구성이 같아 공유한다.
 * 사용처는 safe area 상단을 더해 `poiCardTopInset={insets.top + MAP_TOP_CONTROLS_HEIGHT}` 로 넘긴다.
 */
export const MAP_TOP_CONTROLS_HEIGHT: number = 64;
