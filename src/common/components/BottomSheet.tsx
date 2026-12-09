import type { ReactElement, ReactNode } from "react";
import { View } from "react-native";
import { styles } from "./BottomSheet.styles";

interface Props {
  children: ReactNode;
}

export function BottomSheet({ children }: Props): ReactElement {
  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      {children}
    </View>
  );
}
