import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: colors.scrim, alignItems: "center",
    justifyContent: "center", padding: spacing(6)
  },
  dialog: {
    width: "100%", maxWidth: 320, backgroundColor: colors.bgElevated, borderWidth: 2,
    borderColor: colors.danger, borderRadius: 28, padding: spacing(6)
  },
  icon: {
    alignSelf: "center", width: 56, minHeight: 56, borderRadius: radius.full,
    backgroundColor: colors.dangerTint, borderWidth: 1,
    borderColor: colors.dangerBorder, alignItems: "center", justifyContent: "center",
    marginBottom: spacing(4)
  },
  iconText: {
    fontSize: 26,
  },
  title: {
    color: colors.text, fontSize: 20, fontWeight: "700", textAlign: "center",
    marginBottom: spacing(6)
  },
  actions: {
    flexDirection: "row", gap: spacing(3)
  },
  cancelButton: {
    flex: 1, minHeight: 56, borderRadius: radius.md, backgroundColor: colors.panel,
    alignItems: "center", justifyContent: "center"
  },
  cancelText: {
    color: colors.text, fontSize: fontSize.body, fontWeight: "700"
  },
  callButton: {
    flex: 2, minHeight: 56, borderRadius: radius.md, backgroundColor: colors.danger,
    alignItems: "center", justifyContent: "center"
  },
  callText: {
    color: colors.text, fontSize: fontSize.heading, fontWeight: "700"
  },
  pressed: {
    opacity: 0.85,
  },
});
