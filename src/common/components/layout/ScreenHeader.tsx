import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { ScreenHeaderLabel } from "../../enums/screenHeader";
import { styles } from "./ScreenHeader.styles";

interface Props {
  title: string;
  onBack: () => void;
}

export function ScreenHeader({ title, onBack }: Props): ReactElement {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={ScreenHeaderLabel.BACK}
        style={styles.headerButton}
      >
        <Text style={styles.headerButtonText}>{ScreenHeaderLabel.BACK_ICON}</Text>
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={styles.headerButton} />
    </View>
  );
}
