import { StyleSheet, type ViewStyle } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const FAILED_ICON_SIZE: number = 28;

const skeletonBar: ViewStyle = { borderRadius: 6, backgroundColor: colors.panel };

export const styles = StyleSheet.create({
  textBlock: { gap: spacing(3) },
  description: { color: colors.textDim, fontSize: fontSize.body, lineHeight: 22 },
  errorText: { color: colors.rose, fontSize: fontSize.body, lineHeight: 22 },
  buttons: { gap: 10 },
  cards: { gap: spacing(2) },
  loadingHead: { flexDirection: "row", alignItems: "center", gap: spacing(3) },
  owl: { width: 48, height: 48 },
  loadingTexts: { flex: 1 },
  loadingDescription: { color: colors.textDim, fontSize: fontSize.small, lineHeight: 20 },
  skeletonCard: {
    height: 78, padding: spacing(4), borderRadius: radius.md, backgroundColor: colors.panelInner,
    justifyContent: "space-between"
  },
  skeletonHeader: { flexDirection: "row", justifyContent: "space-between" },
  skeletonName: { ...skeletonBar, width: 72, height: 18 },
  skeletonTime: { ...skeletonBar, width: 48, height: 22 },
  skeletonSpots: { ...skeletonBar, width: 230, height: 14 },
  loadingCta: {
    height: 56, borderRadius: radius.md, backgroundColor: colors.panel, alignItems: "center",
    justifyContent: "center"
  },
  loadingCtaText: { color: colors.textDim, fontSize: fontSize.button, fontWeight: "700" },
  failedIcon: {
    width: 56, height: 56, borderRadius: radius.full, backgroundColor: colors.panel, alignItems: "center",
    justifyContent: "center"
  },
});
