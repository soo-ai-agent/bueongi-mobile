import { StyleSheet } from "react-native";
import { colors, radius } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  button: {
    width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.mapSurface,
    alignItems: "center", justifyContent: "center"
  },
  largeButton: {
    width: 48, height: 48, backgroundColor: colors.mapSurface
  },
  text: {
    color: colors.textLight, fontSize: 28, lineHeight: 28, fontWeight: "600"
  },
  largeText: {
    fontSize: 30, lineHeight: 30
  },
});
