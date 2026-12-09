interface Colors {
  white: string;
  text: string;
  textLight: string;
  textSoft: string;
  textDim: string;
  textWeak: string;
  panelSoft: string;
  panel: string;
  panelInner: string;
  panelPicked: string;
  border: string;
  outline: string;
  backgroundRaised: string;
  sheet: string;
  background: string;
  mapBase: string;
  adBand: string;
  adBandBorder: string;
  black: string;
  shadow: string;
  primarySoft: string;
  primaryLight: string;
  primary: string;
  primaryDark: string;
  onPrimaryText: string;
  onPrimaryTextSoft: string;
  primaryGlass: string;
  primaryBorder: string;
  onPrimaryGlass: string;
  orangeSoft: string;
  orangeLight: string;
  orange: string;
  orangeDark: string;
  onOrangeText: string;
  orangeGlass: string;
  noDataIcon: string;
  dangerSoft: string;
  dangerBorder: string;
  danger: string;
  dangerDark: string;
  dangerGlass: string;
  dangerText: string;
  blue: string;
  blueDark: string;
  blueGlass: string;
  blueBorder: string;
  lightRed: string;
  success: string;
  successSoft: string;
  purple: string;
  markerFill: string;
  mapSurface: string;
  mapShadow: string;
  backdrop: string;
  onColorGlass: string;
}

export const colors: Colors = {
  white: "#FFFFFF",
  text: "#F6F1FF",
  textLight: "#E4DEF7",
  textSoft: "#E4DEF7",
  textDim: "#B9B0D9",
  textWeak: "#8E85B5",
  panelSoft: "#3A3263",
  panel: "#2C2550",
  panelInner: "#241E44",
  panelPicked: "#2A2350",
  border: "#3A3263",
  outline: "#4A4178",
  backgroundRaised: "#211B3D",
  sheet: "#1E1838",
  background: "#15112A",
  mapBase: "#191430",
  adBand: "#0F0C1F",
  adBandBorder: "#2A2350",
  black: "#000000",
  shadow: "#080514",
  primarySoft: "#FDEDE2",
  primaryLight: "#FDCC4C",
  primary: "#FDCC4C",
  primaryDark: "#2A2140",
  onPrimaryText: "#241A05",
  onPrimaryTextSoft: "#4A3A0E",
  primaryGlass: "rgba(253, 204, 76, 0.22)",
  primaryBorder: "rgba(253, 204, 76, 0.55)",
  onPrimaryGlass: "rgba(36, 26, 5, 0.1)",
  orangeSoft: "#fef3c7",
  orangeLight: "#fbbf24",
  orange: "#f59e0b",
  orangeDark: "#78350f",
  onOrangeText: "#451a03",
  orangeGlass: "rgba(245, 158, 11, 0.15)",
  noDataIcon: "#FFB27A",
  dangerSoft: "#fee2e2",
  dangerBorder: "#FF6B5B",
  danger: "#D93A2B",
  dangerDark: "#7f1d1d",
  dangerGlass: "rgba(217, 58, 43, 0.18)",
  dangerText: "#FF8A7A",
  blue: "#60a5fa",
  blueDark: "#3b82f6",
  blueGlass: "rgba(96, 165, 250, 0.12)",
  blueBorder: "rgba(96, 165, 250, 0.4)",
  lightRed: "#f87171",
  success: "#34d399",
  successSoft: "#7FD6A8",
  purple: "#a78bfa",
  markerFill: "#FDEDE2",
  mapSurface: "rgba(33, 27, 61, 0.94)",
  mapShadow: "rgba(8, 5, 20, 0.5)",
  backdrop: "rgba(8, 5, 20, 0.7)",
  onColorGlass: "rgba(255, 255, 255, 0.2)",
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
  biggest: number;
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
  biggest: 30,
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
