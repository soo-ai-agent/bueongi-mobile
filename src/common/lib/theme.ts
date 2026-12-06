export interface Colors {
  white: string;
  text: string;
  textLight: string;
  textSoft: string;
  textDim: string;
  textMuted: string;
  panelSoft: string;
  panel: string;
  border: string;
  bgElevated: string;
  bg: string;
  black: string;
  primarySoft: string;
  primaryLight: string;
  primary: string;
  primaryDeep: string;
  primaryInk: string;
  amberSoft: string;
  amberLight: string;
  amber: string;
  amberDeep: string;
  amberInk: string;
  dangerSoft: string;
  dangerBorder: string;
  danger: string;
  dangerDeep: string;
  blue: string;
  rose: string;
}

export const colors: Colors = {
  white: "#ffffff", text: "#f8fafc", textLight: "#e2e8f0", textSoft: "#cbd5e1", textDim: "#94a3b8",
  textMuted: "#64748b",
  panelSoft: "#475569", panel: "#334155", border: "#334155", bgElevated: "#1e293b", bg: "#0f172a", black: "#000000",
  primarySoft: "#d1fae5", primaryLight: "#6ee7b7", primary: "#10b981", primaryDeep: "#064e3b", primaryInk: "#052e2b",
  amberSoft: "#fef3c7", amberLight: "#fcd34d", amber: "#fbbf24", amberDeep: "#78350f", amberInk: "#451a03",
  dangerSoft: "#fee2e2", dangerBorder: "#fca5a5", danger: "#ef4444", dangerDeep: "#7f1d1d",
  blue: "#60a5fa", rose: "#fb7185"
};

export interface Radius {
  sm: number;
  md: number;
  lg: number;
  full: number;
}

export const radius: Radius = {
  sm: 8, md: 16, lg: 24, full: 999
};
export function spacing(step: number): number {
  return step * 4;
}

export const TAB_ITEM_HEIGHT: number = 54;
export const TAB_BAR_HEIGHT: number = TAB_ITEM_HEIGHT + spacing(1) * 2;
