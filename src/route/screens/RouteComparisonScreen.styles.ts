import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.panel },
  map: { ...StyleSheet.absoluteFillObject },
  headerSafe: { position: "absolute", top: 0, left: 0, right: 0 },
  header: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(3),
    paddingTop: spacing(3)
  },
  endpointPill: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: spacing(2),
    paddingHorizontal: spacing(4), paddingVertical: spacing(3),
    backgroundColor: "rgba(30,41,59,0.92)", borderRadius: radius.full, borderWidth: 1,
    borderColor: colors.panelSoft
  },
  endpointText: {
    flex: 1, color: colors.text, fontSize: 14, fontWeight: "700"
  },
  endpointEdit: { color: colors.blue, fontSize: 13, fontWeight: "700" },
  sheetSafe: {
    ...StyleSheet.absoluteFillObject, justifyContent: "flex-end"
  },
  sheet: {
    maxHeight: "42%", backgroundColor: colors.bgElevated, borderTopLeftRadius: 32,
    borderTopRightRadius: 32, borderTopWidth: 1, borderTopColor: colors.border,
    paddingBottom: spacing(4)
  },
  handle: {
    alignSelf: "center", width: 48, height: 6, backgroundColor: colors.panelSoft,
    borderRadius: radius.full, marginTop: spacing(3)
  },
  sheetContent: {
    paddingHorizontal: spacing(4), paddingTop: spacing(3), gap: spacing(3)
  },
  cta: {
    width: "100%", height: 52, backgroundColor: colors.primary, borderRadius: radius.md,
    alignItems: "center", justifyContent: "center", marginTop: spacing(2)
  },
  ctaText: { color: colors.primaryInk, fontSize: 16, fontWeight: "800" },
  pressed: { opacity: 0.85 },
});
