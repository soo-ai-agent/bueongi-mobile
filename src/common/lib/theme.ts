interface Colors {
  white: string;
  text: string;
  textLight: string;
  textSoft: string;
  textDim: string;
  textMuted: string;
  panelSoft: string;
  panel: string;
  panelInner: string;
  panelSelected: string;
  border: string;
  outline: string;
  bgElevated: string;
  sheet: string;
  bg: string;
  mapBase: string;
  adBand: string;
  adBandBorder: string;
  black: string;
  shadow: string;
  primarySoft: string;
  primaryLight: string;
  primary: string;
  primaryDeep: string;
  primaryInk: string;
  primaryInkSoft: string;
  primaryTint: string;
  primaryBorder: string;
  onPrimaryTint: string;
  amberSoft: string;
  amberLight: string;
  amber: string;
  amberDeep: string;
  amberInk: string;
  amberTint: string;
  apricot: string;
  dangerSoft: string;
  dangerBorder: string;
  danger: string;
  dangerDeep: string;
  dangerTint: string;
  dangerText: string;
  blue: string;
  blueDeep: string;
  blueTint: string;
  blueBorder: string;
  rose: string;
  success: string;
  successSoft: string;
  purple: string;
  markerFill: string;
  mapSurface: string;
  mapShadow: string;
  backdrop: string;
  onColorTint: string;
}

export const colors: Colors = {
  white: "#FFFFFF",
  text: "#F6F1FF",
  textLight: "#E4DEF7",
  textSoft: "#E4DEF7",
  textDim: "#B9B0D9",
  textMuted: "#8E85B5",
  panelSoft: "#3A3263",
  panel: "#2C2550",
  panelInner: "#241E44",
  panelSelected: "#2A2350",
  border: "#3A3263",
  outline: "#4A4178",
  bgElevated: "#211B3D",
  sheet: "#1E1838",
  bg: "#15112A",
  mapBase: "#191430",
  adBand: "#0F0C1F",
  adBandBorder: "#2A2350",
  black: "#000000",
  shadow: "#080514",
  primarySoft: "#FDEDE2",
  primaryLight: "#FDCC4C",
  primary: "#FDCC4C",
  primaryDeep: "#2A2140",
  primaryInk: "#241A05",
  primaryInkSoft: "#4A3A0E",
  primaryTint: "rgba(253, 204, 76, 0.22)",
  primaryBorder: "rgba(253, 204, 76, 0.55)",
  onPrimaryTint: "rgba(36, 26, 5, 0.1)",
  amberSoft: "#fef3c7",
  amberLight: "#fbbf24",
  amber: "#f59e0b",
  amberDeep: "#78350f",
  amberInk: "#451a03",
  amberTint: "rgba(245, 158, 11, 0.15)",
  apricot: "#FFB27A",
  dangerSoft: "#fee2e2",
  dangerBorder: "#FF6B5B",
  danger: "#D93A2B",
  dangerDeep: "#7f1d1d",
  dangerTint: "rgba(217, 58, 43, 0.18)",
  dangerText: "#FF8A7A",
  blue: "#60a5fa",
  blueDeep: "#3b82f6",
  blueTint: "rgba(96, 165, 250, 0.12)",
  blueBorder: "rgba(96, 165, 250, 0.4)",
  rose: "#f87171",
  success: "#34d399",
  successSoft: "#7FD6A8",
  purple: "#a78bfa",
  markerFill: "#FDEDE2",
  mapSurface: "rgba(33, 27, 61, 0.94)",
  mapShadow: "rgba(8, 5, 20, 0.5)",
  backdrop: "rgba(8, 5, 20, 0.7)",
  onColorTint: "rgba(255, 255, 255, 0.2)",
};

interface Radius {
  small: number;
  medium: number;
  large: number;
  extraLarge: number;
  full: number;
}

export const radius: Radius = { small: 12, medium: 16, large: 20, extraLarge: 24, full: 999 };

interface FontSize {
  tiny: number;
  caption: number;
  small: number;
  body: number;
  label: number;
  button: number;
  heading: number;
  subtitle: number;
  title: number;
  headline: number;
  display: number;
  note: number;
  large: number;
  hero: number;
}

export const fontSize: FontSize = {
  tiny: 11,
  caption: 12,
  small: 13,
  body: 15,
  label: 16,
  button: 17,
  heading: 18,
  subtitle: 20,
  title: 22,
  headline: 24,
  display: 26,
  note: 14,
  large: 28,
  hero: 30,
};

interface FontFace {
  fontFamily: string;
}

interface Font {
  regular: FontFace;
  medium: FontFace;
  semibold: FontFace;
  bold: FontFace;
  extrabold: FontFace;
}

// https://docs.expo.dev/develop/user-interface/fonts/#with-expo-font-config-plugin
export const font: Font = {
  regular: { fontFamily: "Pretendard-Regular" },
  medium: { fontFamily: "Pretendard-Medium" },
  semibold: { fontFamily: "Pretendard-SemiBold" },
  bold: { fontFamily: "Pretendard-Bold" },
  extrabold: { fontFamily: "Pretendard-ExtraBold" },
};

export function getSpacing(step: number): number {
  return step * 4;
}

export const TOUCH_TARGET: number = 44;
export const PRESSED_OPACITY: number = 0.85;
