import { StyleSheet } from "react-native";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    paddingHorizontal: spacing(4), paddingVertical: spacing(4), flexDirection: "row",
    alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  headerButton: {
    width: 48, height: 48, alignItems: "center", justifyContent: "center"
  },
  headerButtonText: {
    color: colors.textSoft, fontSize: fontSize.display, lineHeight: 32, fontWeight: "600"
  },
  headerTitle: { color: colors.text, fontSize: fontSize.heading, fontWeight: "700" },
  adSlot: { marginBottom: TAB_BAR_HEIGHT },
  scrollContent: { paddingHorizontal: spacing(6), paddingVertical: spacing(8), gap: spacing(4) },
  notice: {
    flexDirection: "row", gap: spacing(3), backgroundColor: colors.blueTint, borderWidth: 1,
    borderColor: colors.blueBorder, padding: spacing(4), borderRadius: radius.md
  },
  noticeIcon: { color: colors.blue, fontSize: fontSize.body, marginTop: 1 },
  noticeText: { flex: 1, color: colors.textSoft, fontSize: fontSize.small, lineHeight: 21 },
  sectionTitle: { color: colors.text, fontSize: fontSize.body, fontWeight: "800" },
  emptyText: {
    textAlign: "center", color: colors.textDim, fontSize: fontSize.small, paddingVertical: spacing(6)
  },
  guardianCard: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), flexDirection: "row", alignItems: "center",
    gap: spacing(4), overflow: "hidden"
  },
  guardianAccent: {
    position: "absolute", top: 0, left: 0, bottom: 0, width: 4, backgroundColor: colors.primary
  },
  avatar: {
    width: 48, height: 48, backgroundColor: colors.bgElevated, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center"
  },
  avatarText: { fontSize: 22 },
  guardianBody: { flex: 1 },
  guardianName: { color: colors.text, fontWeight: "700", fontSize: fontSize.heading },
  guardianPhone: {
    color: colors.textDim, fontSize: fontSize.small, marginTop: 2, letterSpacing: 0.5
  },
  removeButton: { padding: spacing(2) },
  removeButtonText: { color: colors.textDim, fontSize: fontSize.heading },
  input: {
    width: "100%", backgroundColor: colors.bgElevated, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: radius.md, paddingHorizontal: spacing(4),
    paddingVertical: spacing(3), color: colors.text, fontSize: fontSize.body
  },
  addButton: {
    borderWidth: 1, borderColor: colors.panelSoft, borderStyle: "dashed", borderRadius: radius.lg,
    padding: spacing(6), alignItems: "center", justifyContent: "center", gap: spacing(3)
  },
  addButtonIcon: {
    width: 48, height: 48, backgroundColor: colors.bgElevated, borderRadius: radius.full,
    alignItems: "center", justifyContent: "center"
  },
  addButtonPlus: { color: colors.primary, fontSize: 26, lineHeight: 28 },
  addButtonLabel: { color: colors.textSoft, fontWeight: "700", fontSize: 15 },
  legalLink: {
    marginTop: spacing(6), paddingVertical: spacing(3), alignItems: "center"
  },
  legalLinkText: { color: colors.textMuted, fontSize: 13 },
});
