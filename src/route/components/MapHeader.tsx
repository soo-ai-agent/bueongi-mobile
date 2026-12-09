import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton } from "../../common/components/BackButton";
import { BackIconSize } from "../../common/enums/backButton";
import { styles } from "./MapHeader.styles";

interface Props {
  caption: string;
  title: string;
  onBack: () => void;
}

export function MapHeader({ caption, title, onBack }: Props): ReactElement {
  return (
    <SafeAreaView pointerEvents="box-none" style={styles.safe} edges={["top"]}>
      <View style={styles.card}>
        <BackButton onPress={onBack} iconSize={BackIconSize.ON_MAP} />
        <View style={styles.body}>
          <Text style={styles.caption} numberOfLines={1}>{caption}</Text>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
