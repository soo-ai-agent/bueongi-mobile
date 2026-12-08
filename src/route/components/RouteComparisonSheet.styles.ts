import { StyleSheet, type ViewStyle } from "react-native";
import { colors, font, fontSize, radius, spacing } from "../../common/lib/theme";

export const FAILED_ICON_SIZE: number = 28;
export const NOTE_ICON_SIZE: number = 16;

const skeletonBar: ViewStyle = { borderRadius: 6, backgroundColor: colors.panel };

export const styles = StyleSheet.create({
  failed: { gap: spacing(5) },
  textBlock: { gap: spacing(3) },
  noDataNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(2),
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(3),
    backgroundColor: colors.panelSelected,
    borderRadius: radius.sm,
  },
  noDataNoteText: { flex: 1, color: colors.textSoft, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  errorText: { color: colors.rose, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  buttons: { gap: 10 },
  cards: { gap: spacing(2) },
  loadingHead: { flexDirection: "row", alignItems: "center", gap: spacing(3) },
  owl: { width: 48, height: 48 },
  loadingTexts: { flex: 1 },
  loadingDescription: { color: colors.textDim, ...font.regular, fontSize: fontSize.note, lineHeight: 21 },
  skeletonCard: {
    height: 78,
    padding: spacing(4),
    borderRadius: radius.md,
    backgroundColor: colors.panelInner,
    justifyContent: "space-between",
  },
  skeletonHeader: { flexDirection: "row", justifyContent: "space-between" },
  skeletonNameFirst: { ...skeletonBar, width: 72, height: 18 },
  skeletonNameSecond: { ...skeletonBar, width: 56, height: 18 },
  skeletonNameThird: { ...skeletonBar, width: 64, height: 18 },
  skeletonTime: { ...skeletonBar, width: 48, height: 22 },
  skeletonSpotsFirst: { ...skeletonBar, width: 230, height: 14 },
  skeletonSpotsSecond: { ...skeletonBar, width: 210, height: 14 },
  skeletonSpotsThird: { ...skeletonBar, width: 190, height: 14 },
  loadingCta: {
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingCtaText: { color: colors.textDim, fontSize: fontSize.button, ...font.bold },
  failedIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
});
