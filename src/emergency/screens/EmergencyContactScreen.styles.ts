import { StyleSheet } from "react-native";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    paddingHorizontal: spacing(4), paddingVertical: spacing(4), flexDirection: "row",
    alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  headerButton: {
    width: 40, height: 40, alignItems: "center", justifyContent: "center"
  },
  headerButtonText: {
    color: colors.textSoft, fontSize: 32, lineHeight: 32, fontWeight: "600"
  },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  // 광고는 탭 바 바로 위에 띄운다 — 목록 끝이 광고에 가리지 않게 아래 여백을 그만큼 준다.
  adSlot: {
    position: "absolute", left: 0, right: 0, bottom: TAB_BAR_HEIGHT
  },
  scrollContent: {
    paddingHorizontal: spacing(6), paddingVertical: spacing(8), paddingBottom: spacing(36),
    gap: spacing(4)
  },
  notice: {
    flexDirection: "row", gap: spacing(3), backgroundColor: "rgba(59,130,246,0.1)", borderWidth: 1,
    borderColor: "rgba(59,130,246,0.2)", padding: spacing(4), borderRadius: radius.md
  },
  noticeIcon: { color: colors.blue, fontSize: 16, marginTop: 1 },
  noticeText: { flex: 1, color: colors.textSoft, fontSize: 14, lineHeight: 21 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  emptyText: {
    textAlign: "center", color: colors.textDim, fontSize: 14, paddingVertical: spacing(6)
  },
  contactCard: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), flexDirection: "row", alignItems: "center",
    gap: spacing(4), overflow: "hidden"
  },
  contactAccent: {
    position: "absolute", top: 0, left: 0, bottom: 0, width: 4, backgroundColor: colors.rose
  },
  avatar: {
    width: 48, height: 48, backgroundColor: colors.bgElevated, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center"
  },
  avatarText: { fontSize: 22 },
  contactBody: { flex: 1 },
  contactName: { color: colors.text, fontWeight: "700", fontSize: 18 },
  contactPhone: {
    color: colors.textDim, fontSize: 14, marginTop: 2, letterSpacing: 0.5
  },
  removeButton: { padding: spacing(2) },
  removeButtonText: { color: colors.textDim, fontSize: 18 },
  addForm: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(5), gap: spacing(3)
  },
  input: {
    width: "100%", backgroundColor: colors.bgElevated, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: radius.md, paddingHorizontal: spacing(4),
    paddingVertical: spacing(3), color: colors.text, fontSize: 16
  },
  formActions: {
    flexDirection: "row", gap: spacing(2), paddingTop: spacing(1)
  },
  formButton: {
    flex: 1, borderRadius: radius.md, paddingVertical: spacing(3), alignItems: "center"
  },
  formButtonSecondary: { backgroundColor: colors.panelSoft },
  formButtonSecondaryText: {
    color: colors.text, fontWeight: "700", fontSize: 15
  },
  formButtonPrimary: { backgroundColor: colors.primary },
  formButtonPrimaryText: {
    color: colors.primaryInk, fontWeight: "700", fontSize: 15
  },
  addButton: {
    borderWidth: 1, borderColor: colors.panelSoft, borderStyle: "dashed", borderRadius: radius.lg,
    padding: spacing(6), alignItems: "center", justifyContent: "center", gap: spacing(3)
  },
  addButtonIcon: {
    width: 48, height: 48, backgroundColor: colors.bgElevated, borderRadius: radius.full,
    alignItems: "center", justifyContent: "center"
  },
  addButtonPlus: { color: colors.blue, fontSize: 26, lineHeight: 28 },
  addButtonLabel: { color: colors.textSoft, fontWeight: "700", fontSize: 15 },
  legalLink: {
    marginTop: spacing(6), paddingVertical: spacing(3), alignItems: "center"
  },
  legalLinkText: { color: colors.textMuted, fontSize: 13 },
});
