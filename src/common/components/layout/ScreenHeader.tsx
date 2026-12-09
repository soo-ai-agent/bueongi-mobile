import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { IconName } from "../../enums/icon";
import { ScreenHeaderLabel } from "../../enums/screenHeader";
import { colors } from "../../lib/theme";
import { Icon } from "../Icon";
import { BACK_ICON_SIZE, getHeaderButtonStyle, styles } from "./ScreenHeader.styles";

interface Props {
  title: string;
  onBack: () => void;
}

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const RIGHT_SPACE: ReactElement = <View style={styles.headerButton} />;

export function ScreenHeader({ title, onBack }: Props): ReactElement {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={ScreenHeaderLabel.BACK}
        style={getHeaderButtonStyle}
      >
        {BACK_ICON}
      </Pressable>
      <Text style={styles.headerTitle} accessibilityRole="header">{title}</Text>
      {RIGHT_SPACE}
    </View>
  );
}
