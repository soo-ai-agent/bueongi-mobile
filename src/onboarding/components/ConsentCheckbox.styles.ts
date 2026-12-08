import { StyleSheet, type ViewStyle } from "react-native";
import { colors } from "../../common/lib/theme";

const BOX_SIZE: number = 22;
const BOX_RADIUS: number = 5;

export const CHECK_ICON_SIZE: number = 16;

const box: ViewStyle = {
  width: BOX_SIZE,
  height: BOX_SIZE,
  borderRadius: BOX_RADIUS,
  borderWidth: 1.5,
  borderColor: colors.textMuted,
  alignItems: "center",
  justifyContent: "center",
};

export const styles = StyleSheet.create({
  box,
  boxChecked: { ...box, borderColor: colors.primary, backgroundColor: colors.primary },
});
