import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { ConsentLabel } from "../enums/consent";
import { ConsentCheckbox } from "./ConsentCheckbox";
import { styles } from "./ConsentAllRow.styles";

interface Props {
  isChecked: boolean;
  onPress: () => void;
}

export function ConsentAllRow({ isChecked, onPress }: Props): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      accessibilityLabel={ConsentLabel.ALL}
      style={styles.all}
    >
      <ConsentCheckbox isChecked={isChecked} />
      <View>
        <Text style={styles.allTitle}>{ConsentLabel.ALL}</Text>
        <Text style={styles.allSubtitle}>{ConsentLabel.ALL_SUBTITLE}</Text>
      </View>
    </Pressable>
  );
}
