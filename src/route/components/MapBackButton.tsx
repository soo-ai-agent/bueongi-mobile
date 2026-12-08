import type { ReactElement } from "react";
import { Pressable, type PressableStateCallbackType } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors } from "../../common/lib/theme";
import { MapBackButtonLabel } from "../enums/mapBackButton";
import { BACK_ICON_SIZE, styles } from "./MapBackButton.styles";

interface Props {
  onPress: () => void;
}

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;

export function MapBackButton({ onPress }: Props): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={MapBackButtonLabel.BACK}
      style={({ pressed }: PressableStateCallbackType) => [styles.button, getStyleWhen(pressed, styles.pressed)]}
    >
      {BACK_ICON}
    </Pressable>
  );
}
