import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { BackIconSize } from "../../enums/backButton";
import { BackButton } from "../BackButton";
import { styles } from "./ScreenHeader.styles";

interface Props {
  title: string;
  onBack: () => void;
}

export function ScreenHeader({ title, onBack }: Props): ReactElement {
  return (
    <View style={styles.header}>
      <BackButton onPress={onBack} iconSize={BackIconSize.PLAIN} />
      <Text style={styles.headerTitle} accessibilityRole="header">{title}</Text>
      <View style={styles.headerButton} />
    </View>
  );
}
