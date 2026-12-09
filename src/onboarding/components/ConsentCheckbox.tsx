import type { ReactElement } from "react";
import { View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { CHECK_ICON_SIZE, styles } from "./ConsentCheckbox.styles";

const CHECK_ICON: ReactElement = <Icon name={IconName.CHECK} size={CHECK_ICON_SIZE} color={colors.onPrimaryText} />;

export function ConsentCheckbox({ isChecked }: { isChecked: boolean }): ReactElement {
  if (isChecked) {
    return <View style={styles.boxChecked}>{CHECK_ICON}</View>;
  }
  return <View style={styles.box} />;
}
