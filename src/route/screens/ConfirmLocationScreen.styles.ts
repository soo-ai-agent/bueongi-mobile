import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: {
      flex: 1, backgroundColor: colors.bgElevated
    },
    map: { ...StyleSheet.absoluteFillObject },
    crosshairWrap: {
      ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center"
    },
    crosshair: {
      fontSize: 32, color: colors.primary, opacity: 0.5, marginBottom: 48
    },
    headerSafe: { position: "absolute", top: 0, left: 0, right: 0 },
    header: {
      flexDirection: "row", alignItems: "center", paddingHorizontal: spacing(4),
      paddingTop: spacing(4)
    },
    headerPill: {
      marginLeft: spacing(3), paddingHorizontal: spacing(4), paddingVertical: 10,
      backgroundColor: "rgba(51,65,85,0.9)", borderRadius: radius.full, borderWidth: 1,
      borderColor: colors.panelSoft
    },
    headerPillText: { color: colors.text, fontWeight: "700", fontSize: 14 },
    sheetSafe: {
      ...StyleSheet.absoluteFillObject, justifyContent: "flex-end"
    },
    sheet: {
      backgroundColor: colors.bgElevated, borderTopLeftRadius: 32, borderTopRightRadius: 32,
      padding: spacing(6), paddingBottom: spacing(8), borderTopWidth: 1, borderTopColor: colors.border
    },
    handle: {
      alignSelf: "center", width: 48, height: 6, backgroundColor: colors.panelSoft,
      borderRadius: radius.full, marginBottom: spacing(6)
    },
    sheetTitle: {
      color: colors.text, fontSize: 24, fontWeight: "800", marginBottom: spacing(4)
    },
    destCard: {
      flexDirection: "row", alignItems: "center", gap: spacing(4), backgroundColor: colors.panel,
      padding: spacing(4), borderRadius: radius.lg, borderWidth: 1, borderColor: colors.panelSoft,
      marginBottom: spacing(8)
    },
    destIcon: {
      width: 48, height: 48, backgroundColor: colors.bgElevated, borderRadius: radius.full,
      alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.panelSoft
    },
    destIconText: { fontSize: 22 },
    destBody: { flex: 1 },
    destName: { color: colors.text, fontWeight: "700", fontSize: 18 },
    destAddress: { color: colors.textDim, fontSize: 14, marginTop: 2 },
    cta: {
      width: "100%", height: 56, backgroundColor: colors.primary, borderRadius: radius.lg,
      alignItems: "center", justifyContent: "center"
    },
    ctaText: { color: colors.primaryInk, fontSize: 17, fontWeight: "800" },
    pressed: { opacity: 0.85 },
  });
}
