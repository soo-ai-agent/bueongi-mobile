import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { IconName } from "../../enums/icon";
import { ScreenHeaderLabel } from "../../enums/screenHeader";
import { getStyleWhen } from "../../lib/styleWhen";
import { colors } from "../../lib/theme";
import { Icon } from "../Icon";
import { BACK_ICON_SIZE, styles } from "./ScreenHeader.styles";

interface Props {
  title: string;
  onBack: () => void;
}

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const TITLE_BALANCER: ReactElement = <View style={styles.headerButton} />;

export function ScreenHeader({ title, onBack }: Props): ReactElement {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={ScreenHeaderLabel.BACK}
        style={({ pressed }: PressableStateCallbackType) => [
          styles.headerButton,
          getStyleWhen(pressed, styles.pressed),
        ]}
      >
        {BACK_ICON}
      </Pressable>
      <Text style={styles.headerTitle} accessibilityRole="header">{title}</Text>
      {TITLE_BALANCER}
    </View>
  );
}
