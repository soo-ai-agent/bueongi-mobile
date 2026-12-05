import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: {
      flex: 1, backgroundColor: colors.bgElevated, paddingHorizontal: spacing(6)
    },
    content: {
      flex: 1, alignItems: "center", justifyContent: "center"
    },
    heroCircle: {
      padding: spacing(6), borderRadius: radius.full, backgroundColor: colors.panel, borderWidth: 1,
      borderColor: colors.panelSoft, marginBottom: spacing(8)
    },
    heroEmoji: { fontSize: 56, textAlign: "center" },
    title: {
      color: colors.text, fontSize: 24, fontWeight: "800", textAlign: "center", lineHeight: 30,
      marginBottom: spacing(4)
    },
    description: { color: colors.textSoft, fontSize: 17, textAlign: "center", lineHeight: 26 },
    settingsHint: {
      marginTop: spacing(6), color: colors.textDim, fontSize: 14, lineHeight: 20, textAlign: "center"
    },
    footer: {
      alignItems: "center", gap: spacing(3), paddingTop: spacing(4), paddingBottom: spacing(4)
    },
    textLink: {
      color: colors.textDim, fontSize: 14, fontWeight: "500", paddingVertical: spacing(1)
    },
  });
}
