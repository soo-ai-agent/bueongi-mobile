/**
 * 앱 전역 디자인 토큰 — 웹앱과 동일한 slate/emerald 팔레트를 hex로 고정한다.
 * 네이티브 화면(StyleSheet)이 이 값을 참조해 웹과 색·간격을 일치시킨다.
 */
export const colors = {
  bg: '#0f172a',
  bgElevated: '#1e293b',
  panel: '#334155',
  panelSoft: '#475569',
  text: '#f8fafc',
  textDim: '#94a3b8',
  textMuted: '#64748b',
  primary: '#10b981',
  primaryInk: '#052e2b',
  blue: '#60a5fa',
  amber: '#fbbf24',
  rose: '#fb7185',
  border: '#334155',
} as const;

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  full: 999,
} as const;

/** 4px 그리드 간격 헬퍼. spacing(4) = 16px. */
export function spacing(step: number): number {
  return step * 4;
}
