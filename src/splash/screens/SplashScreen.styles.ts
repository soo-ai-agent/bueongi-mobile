import { StyleSheet } from "react-native";
import { type Colors } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    container: {
      flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg
    },
    logo: {
      width: 110, height: 110,
    },
    title: {
      marginTop: 20, color: colors.text, fontSize: 34, fontWeight: "800", letterSpacing: 1
    },
    titleFont: { fontFamily: "Jua_400Regular", fontWeight: "normal", letterSpacing: 2 },
    description: {
      marginTop: 14, color: colors.textDim, fontSize: 15, fontWeight: "400", lineHeight: 24,
      letterSpacing: 0.2, textAlign: "center"
    },
    descriptionFont: { fontFamily: "GowunDodum_400Regular", letterSpacing: 0.4 },
    version: {
      position: "absolute", bottom: 48, color: colors.textMuted, fontSize: 12, fontWeight: "500",
      letterSpacing: 0.4
    },
  });
}
