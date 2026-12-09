import type { ReactElement } from "react";
import { TouchableOpacity } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { MapBackButtonLabel } from "../enums/mapBackButton";
import { BACK_ICON_SIZE, styles } from "./MapBackButton.styles";

interface Props {
  onPress: () => void;
}

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;

export function MapBackButton({ onPress }: Props): ReactElement {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={MapBackButtonLabel.BACK}
      activeOpacity={PRESSED_OPACITY}
      style={styles.button}
    >
      {BACK_ICON}
    </TouchableOpacity>
  );
}
