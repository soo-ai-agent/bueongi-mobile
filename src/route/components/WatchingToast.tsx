import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { FlyingOwl } from "../../common/components/FlyingOwl";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { NavigationLabel } from "../enums/navigation";
import { CLOSE_ICON_SIZE, styles } from "./WatchingToast.styles";

interface Props {
  onClose: () => void;
}

export function WatchingToast({ onClose }: Props): ReactElement {
  return (
    <View style={styles.toast} accessibilityRole="alert">
      <FlyingOwl style={styles.owl} active />
      <View style={styles.texts}>
        <Text style={styles.title}>{NavigationLabel.GUARDIAN_WATCHING}</Text>
        <Text style={styles.description}>{NavigationLabel.GUARDIAN_WATCHING_DESCRIPTION}</Text>
      </View>
      <TouchableOpacity
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={NavigationLabel.WATCHING_CLOSE}
        activeOpacity={PRESSED_OPACITY}
        style={styles.close}
      >
        <Icon name={IconName.CLOSE} size={CLOSE_ICON_SIZE} color={colors.textDim} />
      </TouchableOpacity>
    </View>
  );
}
