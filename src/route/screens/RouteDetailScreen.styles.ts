import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.panel },
    map: { ...StyleSheet.absoluteFillObject },
    headerSafe: { position: "absolute", top: 0, left: 0, right: 0 },
    header: {
      flexDirection: "row", alignItems: "center", gap: spacing(2),
      paddingHorizontal: spacing(3), paddingTop: spacing(3)
    },
    listButton: {
      flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(4),
      paddingVertical: spacing(3), backgroundColor: "rgba(30,41,59,0.92)", borderRadius: radius.full,
      borderWidth: 1, borderColor: colors.panelSoft
    },
    listButtonText: { color: colors.text, fontSize: 14, fontWeight: "700" },
    sheetSafe: {
      ...StyleSheet.absoluteFillObject, justifyContent: "flex-end"
    },
    sheet: {
      maxHeight: "62%", backgroundColor: colors.panel, borderTopLeftRadius: 32,
      borderTopRightRadius: 32, borderTopWidth: 1, borderTopColor: colors.panelSoft,
      paddingBottom: spacing(4)
    },
    handle: {
      alignSelf: "center", width: 48, height: 6, backgroundColor: colors.panelSoft,
      borderRadius: radius.full, marginTop: spacing(3)
    },
    sheetContent: {
      paddingHorizontal: spacing(6), paddingTop: spacing(3), gap: spacing(3)
    },
    endpointText: { color: colors.textDim, fontSize: 14, fontWeight: "600" },
    titleRow: { gap: spacing(1) },
    routeName: { color: colors.text, fontSize: 24, fontWeight: "800" },
    routeMeta: { color: colors.textSoft, fontSize: 16, fontWeight: "600" },
    routeTime: { color: colors.blue },
    scoreBadge: {
      flexDirection: "row", alignItems: "center", gap: spacing(2), alignSelf: "flex-start",
      backgroundColor: "rgba(16,185,129,0.12)", borderRadius: radius.md,
      paddingHorizontal: spacing(3), paddingVertical: spacing(2)
    },
    scoreBadgeLabel: { color: colors.textDim, fontSize: 13 },
    scoreBadgeValue: { color: colors.primary, fontSize: 18, fontWeight: "800" },
    startButton: {
      width: "100%", height: 60, backgroundColor: colors.primary, borderRadius: radius.lg,
      alignItems: "center", justifyContent: "center", marginTop: spacing(2)
    },
    startButtonText: {
      color: colors.primaryInk, fontSize: 18, fontWeight: "800"
    },
    pressed: { opacity: 0.85 },
  });
}
