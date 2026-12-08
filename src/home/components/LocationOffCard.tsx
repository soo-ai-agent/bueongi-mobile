import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { HomeLocationOffLabel } from "../enums/homeSheet";
import { LOCATION_OFF_ICON_SIZE, styles } from "./LocationOffCard.styles";

interface Props {
  onOpenSettings: () => void;
}

const LOCATION_OFF_ICON: ReactElement = (
  <View style={styles.icon}>
    <Icon name={IconName.PIN_OFF} size={LOCATION_OFF_ICON_SIZE} color={colors.primary} />
  </View>
);

export function LocationOffCard({ onOpenSettings }: Props): ReactElement {
  return (
    <View style={styles.card} accessibilityRole="alert">
      <View style={styles.head}>
        {LOCATION_OFF_ICON}
        <View style={styles.body}>
          <Text style={styles.title}>{HomeLocationOffLabel.TITLE}</Text>
          <Text style={styles.description}>{HomeLocationOffLabel.DESCRIPTION}</Text>
        </View>
      </View>
      <Pressable
        onPress={onOpenSettings}
        accessibilityRole="button"
        style={({ pressed }: PressableStateCallbackType) => [
          styles.settingsButton,
          getStyleWhen(pressed, styles.pressed),
        ]}
      >
        <Text style={styles.settingsText}>{HomeLocationOffLabel.OPEN_SETTINGS}</Text>
      </Pressable>
    </View>
  );
}
