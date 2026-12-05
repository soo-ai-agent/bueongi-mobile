import { StyleSheet } from "react-native";
import { type Colors } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: {
      flex: 1, alignItems: "center", justifyContent: "center", gap: 12,
      backgroundColor: colors.bg, padding: 24
    },
    owl: { width: 96, height: 96, marginBottom: 8 },
    title: { color: colors.text, fontSize: 18, fontWeight: "700", textAlign: "center" },
    body: { color: colors.textDim, fontSize: 14, textAlign: "center", lineHeight: 21 },
    storeButton: {
      marginTop: 12, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12,
      backgroundColor: colors.primary, alignItems: "center"
    },
    storeButtonText: { color: colors.text, fontSize: 15, fontWeight: "700" },
    pressed: { opacity: 0.8 },
  });
}
