import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../../shared/lib/theme";

export const styles = StyleSheet.create({
  resultList: { paddingTop: spacing(1) },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(4),
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(4),
    borderBottomWidth: 1,
    borderBottomColor: "rgba(51,65,85,0.5)",
  },
  resultRowPressed: { backgroundColor: colors.panel },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  resultIconText: { fontSize: 18 },
  resultBody: { flex: 1 },
  resultName: { color: colors.text, fontSize: 16, fontWeight: "700" },
  resultAddress: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  stateBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: spacing(20),
    paddingHorizontal: spacing(8),
    gap: spacing(3),
  },
  stateEmoji: { fontSize: 36 },
  stateTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  stateDesc: {
    color: colors.textDim,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  retryButton: {
    marginTop: spacing(1),
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(3),
  },
  retryButtonText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },
  pressed: { opacity: 0.85 },
});
