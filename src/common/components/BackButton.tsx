import type { ReactElement } from "react";
import { TouchableOpacity } from "react-native";
import { BackButtonLabel, type BackIconSize } from "../enums/backButton";
import { IconName } from "../enums/icon";
import { colors, PRESSED_OPACITY } from "../lib/theme";
import { Icon } from "./Icon";
import { BACK_ICON_SIZES, styles } from "./BackButton.styles";

interface Props {
  onPress: () => void;
  iconSize: BackIconSize;
}

export function BackButton({ onPress, iconSize }: Props): ReactElement {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={BackButtonLabel.BACK}
      activeOpacity={PRESSED_OPACITY}
      style={styles.button}
    >
      <Icon name={IconName.BACK} size={BACK_ICON_SIZES[iconSize]} color={colors.text} />
    </TouchableOpacity>
  );
}
