import type { ReactElement } from "react";
import { Pressable } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { MapBackButtonLabel } from "../enums/mapBackButton";
import { BACK_ICON_SIZE, getButtonStyle } from "./MapBackButton.styles";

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
      style={getButtonStyle}
    >
      {BACK_ICON}
    </Pressable>
  );
}
