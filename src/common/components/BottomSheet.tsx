import type { ReactElement, ReactNode } from "react";
import { View } from "react-native";
import { styles } from "./BottomSheet.styles";

interface Props {
  children: ReactNode;
}

const HANDLE: ReactElement = <View style={styles.handle} />;

export function BottomSheet({ children }: Props): ReactElement {
  return (
    <View style={styles.sheet}>
      {HANDLE}
      {children}
    </View>
  );
}
