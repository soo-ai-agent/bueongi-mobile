import { createContext, useContext, useMemo } from "react";

export const darkColors = {
  white: "#ffffff", text: "#f8fafc", textLight: "#e2e8f0", textSoft: "#cbd5e1", textDim: "#94a3b8", textMuted: "#64748b",
  panelSoft: "#475569", panel: "#334155", border: "#334155", bgElevated: "#1e293b", bg: "#0f172a", black: "#000000",
  primarySoft: "#d1fae5", primaryLight: "#6ee7b7", primary: "#10b981", primaryDeep: "#064e3b", primaryInk: "#052e2b",
  amberSoft: "#fef3c7", amberLight: "#fcd34d", amber: "#fbbf24", amberDeep: "#78350f", amberInk: "#451a03",
  dangerSoft: "#fee2e2", dangerBorder: "#fca5a5", danger: "#ef4444", dangerDeep: "#7f1d1d",
  blue: "#60a5fa", rose: "#fb7185"
};

export type Colors = typeof darkColors;

export const ColorsContext = createContext<Colors>(darkColors);

export function useColors(): Colors {
  return useContext(ColorsContext);
}

export function useStyles<Styles>(createStyles: (colors: Colors) => Styles): Styles {
  const colors = useColors();
  return useMemo(() => createStyles(colors), [createStyles, colors]);
}

export const radius = {
  sm: 8, md: 16, lg: 24, full: 999
};
export function spacing(step: number): number {
  return step * 4;
}
