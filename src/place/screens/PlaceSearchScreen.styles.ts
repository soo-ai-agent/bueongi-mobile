import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), paddingHorizontal: spacing(3),
    paddingVertical: spacing(3), borderBottomWidth: 1, borderBottomColor: colors.border
  },
  backButton: {
    width: 48, height: 48, alignItems: "center", justifyContent: "center"
  },
  backButtonText: {
    color: colors.textSoft, fontSize: fontSize.display, lineHeight: 32, fontWeight: "600"
  },
  searchBar: {
    flex: 1, flexDirection: "row", alignItems: "center", gap: spacing(2),
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.md, paddingHorizontal: spacing(3), minHeight: 52
  },
  searchIcon: { fontSize: fontSize.body },
  searchInput: { flex: 1, color: colors.text, fontSize: fontSize.body, padding: 0 },
  clearIcon: { color: colors.textDim, fontSize: fontSize.body, paddingHorizontal: 4 },
  scrollContent: { paddingBottom: spacing(8) },
  saveNotice: {
    marginHorizontal: spacing(4), marginTop: spacing(4), backgroundColor: colors.blueTint,
    borderWidth: 1, borderColor: colors.blueBorder, paddingHorizontal: spacing(4),
    paddingVertical: spacing(3), borderRadius: radius.md
  },
  saveNoticeText: { color: colors.textSoft, fontSize: fontSize.small, lineHeight: 20 },
  saveNoticeStrong: { color: colors.blue, fontWeight: "700" },
  section: { padding: spacing(6), gap: spacing(2) },
  sectionTitle: {
    color: colors.text, fontSize: fontSize.body, fontWeight: "700", marginBottom: spacing(2)
  },
  emptyText: {
    color: colors.textDim, fontSize: fontSize.small, paddingVertical: spacing(4)
  },
});
