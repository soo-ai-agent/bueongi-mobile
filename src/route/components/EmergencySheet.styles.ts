import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    backdrop: {
      flex: 1, backgroundColor: "rgba(15, 23, 42, 0.7)", justifyContent: "flex-end"
    },
    backdropTouch: StyleSheet.absoluteFillObject,
    sheet: {
      backgroundColor: colors.panel, borderTopLeftRadius: 32, borderTopRightRadius: 32,
      borderTopWidth: 1, borderTopColor: colors.panelSoft, paddingHorizontal: spacing(6),
      paddingTop: spacing(3), gap: spacing(4)
    },
    handle: {
      alignSelf: "center", width: 48, height: 5, borderRadius: radius.full,
      backgroundColor: colors.panelSoft
    },
    title: {
      color: colors.text, fontSize: 20, fontWeight: "700"
    },
    callButton: {
      backgroundColor: colors.danger, borderRadius: 28, padding: spacing(6), flexDirection: "row",
      alignItems: "center", gap: spacing(5)
    },
    callIcon: {
      width: 64, height: 64, borderRadius: radius.full, backgroundColor: "rgba(255, 255, 255, 0.2)",
      alignItems: "center", justifyContent: "center"
    },
    callIconText: {
      fontSize: 30,
    },
    callTitle: {
      color: colors.text, fontSize: 24, fontWeight: "700"
    },
    callDesc: {
      color: colors.dangerSoft, fontSize: 14, fontWeight: "500", marginTop: spacing(1)
    },
    guardianButton: {
      backgroundColor: colors.panelSoft, borderWidth: 1, borderColor: colors.panelSoft,
      borderRadius: 28, padding: spacing(5), flexDirection: "row", alignItems: "center",
      gap: spacing(4)
    },
    guardianIcon: {
      width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.bgElevated,
      borderWidth: 1, borderColor: colors.panel, alignItems: "center", justifyContent: "center"
    },
    guardianIconText: {
      fontSize: 22,
    },
    guardianBody: {
      flex: 1, minWidth: 0
    },
    guardianTitle: {
      color: colors.text, fontSize: 18, fontWeight: "700"
    },
    guardianDesc: {
      color: colors.textDim, fontSize: 14, fontWeight: "500", marginTop: spacing(1)
    },
    pressed: {
      opacity: 0.85,
    },
  });
}
