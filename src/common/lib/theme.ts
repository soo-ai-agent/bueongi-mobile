export const colors = {
  white: "#ffffff", text: "#faf7ff", textLight: "#eee8fa", textSoft: "#d5cde6",
  textDim: "#b8afca", textMuted: "#a69bbd",
  panelSoft: "#655b7b", panel: "#2c2640", border: "#423852", bgElevated: "#201b30",
  bg: "#141225", black: "#000000",
  primarySoft: "#eee7ff", primaryLight: "#d5c4ff", primary: "#bba3ff",
  primaryDeep: "#35274f", primaryInk: "#211533",
  primaryTint: "rgba(187,163,255,0.14)", primaryBorder: "rgba(187,163,255,0.55)",
  amberSoft: "#fff3d1", amberLight: "#ffe08a", amber: "#ffd05a", amberDeep: "#60431c", amberInk: "#35230c",
  amberTint: "rgba(255,208,90,0.14)", amberBorder: "rgba(255,208,90,0.55)",
  dangerSoft: "#ffe3e5", dangerBorder: "#ffadb5", danger: "#bd2941", dangerDeep: "#642336",
  dangerTint: "rgba(189,41,65,0.18)",
  blue: "#9cc8ff", blueTint: "rgba(156,200,255,0.12)", blueBorder: "rgba(156,200,255,0.4)",
  rose: "#ffa9c4", success: "#7bd9b1",
  mapSurface: "rgba(32,27,48,0.97)", scrim: "rgba(10,8,20,0.78)",
  surfaceTint: "rgba(20,18,37,0.6)", onColorTint: "rgba(255,255,255,0.16)"
};

export const radius = { sm: 10, md: 18, lg: 28, full: 999 };
export const fontSize = { caption: 12, small: 14, body: 16, heading: 18, title: 24, display: 32 };

export function spacing(step: number): number {
  return step * 4;
}
