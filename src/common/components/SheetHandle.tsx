import type { ReactElement } from "react";
import { View } from "react-native";
import { styles } from "./SheetHandle.styles";

export function SheetHandle(): ReactElement {
  return <View style={styles.handle} />;
}
