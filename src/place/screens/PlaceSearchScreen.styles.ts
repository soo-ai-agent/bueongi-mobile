import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bgElevated },
    header: {
      flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(3),
      paddingVertical: spacing(3), borderBottomWidth: 1, borderBottomColor: colors.border
    },
    backButton: {
      width: 40, height: 40, alignItems: "center", justifyContent: "center"
    },
    backButtonText: {
      color: colors.textSoft, fontSize: 32, lineHeight: 32, fontWeight: "600"
    },
    searchBar: {
      flex: 1, flexDirection: "row", alignItems: "center", gap: spacing(2),
      backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
      borderRadius: radius.md, paddingHorizontal: spacing(3), height: 46
    },
    searchIcon: { fontSize: 16 },
    searchInput: { flex: 1, color: colors.text, fontSize: 16, padding: 0 },
    clearIcon: { color: colors.textDim, fontSize: 16, paddingHorizontal: 4 },
    scrollContent: { paddingBottom: spacing(8) },
    saveNotice: {
      marginHorizontal: spacing(4), marginTop: spacing(4), backgroundColor: "rgba(59,130,246,0.1)",
      borderWidth: 1, borderColor: "rgba(59,130,246,0.2)", paddingHorizontal: spacing(4),
      paddingVertical: spacing(3), borderRadius: radius.md
    },
    saveNoticeText: { color: colors.textSoft, fontSize: 14, lineHeight: 20 },
    saveNoticeStrong: { color: colors.blue, fontWeight: "700" },
    section: { padding: spacing(6), gap: spacing(2) },
    sectionTitle: {
      color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: spacing(2)
    },
    emptyText: {
      color: colors.textDim, fontSize: 14, paddingVertical: spacing(4)
    },
  });
}
