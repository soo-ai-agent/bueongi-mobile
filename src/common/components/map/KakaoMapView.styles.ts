import { StyleSheet } from "react-native";
import { colors } from "../../lib/theme";

export const styles = StyleSheet.create({
  container: { overflow: "hidden", backgroundColor: colors.bg },
  web: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.bg },
  fallback: {
    flex: 1, alignItems: "center", justifyContent: "center", gap: 6,
    backgroundColor: colors.bgElevated, padding: 16
  },
  fallbackText: {
    color: colors.text, fontSize: 14, fontWeight: "600", textAlign: "center"
  },
  fallbackHint: { color: colors.textDim, fontSize: 12, textAlign: "center" },
  controls: {
    position: "absolute", right: 16, gap: 14, alignItems: "flex-end"
  },
  // 확대·축소는 짝이라 한 알약으로 붙이고, 위치·나침반과는 사이를 띄운다.
  zoomGroup: {
    width: 46, borderRadius: 23, overflow: "hidden", backgroundColor: "rgba(30,41,59,0.94)",
    borderWidth: 1, borderColor: colors.panelSoft, shadowColor: colors.black, shadowOpacity: 0.3,
    shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 5
  },
  zoomButton: { height: 44, alignItems: "center", justifyContent: "center" },
  zoomDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.panelSoft },
  controlsMiddle: {
    top: "38%",
  },
  controlButton: {
    width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(30,41,59,0.94)", borderWidth: 1, borderColor: colors.panelSoft,
    shadowColor: colors.black, shadowOpacity: 0.3, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 5
  },
  controlButtonActive: { borderColor: colors.primary },
  zoomText: { color: colors.text, fontSize: 21, fontWeight: "700", lineHeight: 24 },
  controlButtonPressed: { opacity: 0.8 },

  // 현재 위치 버튼 — GPS 조준선(고리 + 중심점 + 상하좌우 눈금)을 View 로 그린다.
  crosshairWrap: {
    width: 46, height: 46, alignItems: "center", justifyContent: "center"
  },
  crosshairRing: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.text,
    alignItems: "center", justifyContent: "center"
  },
  crosshairDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary
  },
  crosshairTick: { position: "absolute", backgroundColor: colors.text },
  crosshairTickTop: { top: 6, left: 22, width: 2, height: 5 },
  crosshairTickBottom: { bottom: 6, left: 22, width: 2, height: 5 },
  crosshairTickLeft: { left: 6, top: 22, width: 5, height: 2 },
  crosshairTickRight: { right: 6, top: 22, width: 5, height: 2 },

  // 방위 버튼 — 나침반 바늘(북쪽 빨강·남쪽 회백) 두 삼각형을 border 로 그린다.
  needleWrap: { alignItems: "center" },
  needleNorth: {
    width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderBottomWidth: 11,
    borderLeftColor: "transparent", borderRightColor: "transparent", borderBottomColor: colors.rose
  },
  needleSouth: {
    width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 11,
    borderLeftColor: "transparent", borderRightColor: "transparent", borderTopColor: colors.text
  },
});
