import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg
  },
  logo: {
    width: 110, height: 110,
  },
  title: {
    marginTop: 20, color: colors.text, fontSize: 34, fontWeight: "800", letterSpacing: 1
  },
  titleFont: { fontFamily: "Jua_400Regular", fontWeight: "normal", letterSpacing: 2 },
  description: {
    marginTop: 14, color: colors.textDim, fontSize: 15, fontWeight: "400", lineHeight: 24,
    letterSpacing: 0.2, textAlign: "center"
  },
  descriptionFont: { fontFamily: "GowunDodum_400Regular", letterSpacing: 0.4 },
  version: {
    position: "absolute", bottom: 48, color: colors.textMuted, fontSize: 12, fontWeight: "500",
    letterSpacing: 0.4
  },
  offline: {
    marginTop: spacing(8), marginHorizontal: spacing(8), paddingVertical: spacing(4),
    paddingHorizontal: spacing(5), borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.panelSoft, backgroundColor: colors.bgElevated, alignItems: "center"
  },
  offlineTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  offlineBody: {
    marginTop: spacing(2), color: colors.textDim, fontSize: 13, lineHeight: 20,
    textAlign: "center"
  },
  offlineTarget: {
    marginTop: spacing(2), color: colors.textMuted, fontSize: 11, letterSpacing: 0.2
  },
  retryButton: {
    marginTop: spacing(4), paddingVertical: spacing(2), paddingHorizontal: spacing(6),
    borderRadius: radius.md, backgroundColor: colors.primary
  },
  retryPressed: { opacity: 0.85 },
  retryText: { color: colors.primaryInk, fontSize: 14, fontWeight: "800" },
});
