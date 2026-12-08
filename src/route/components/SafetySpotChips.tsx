import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import type { MapMarkerType } from "../../common/enums/map";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { styleWhen } from "../../common/lib/styleWhen";
import { colors } from "../../common/lib/theme";
import { NavigationLabel } from "../enums/navigation";
import type { SafetySpotChip, SafetySpotChips as SafetySpotChipsData } from "../types/navigation";
import { SPOT_LOOKS } from "./SafetySpotBadge.styles";
import { styles } from "./SafetySpotChips.styles";

interface Props {
  data: SafetySpotChipsData;
  onPressChip: (type: MapMarkerType) => void;
}

const CHIP_ICON_SIZE: number = 13;
const CHIP_HIT_SLOP: number = 6;
const NOTICE_ICON_SIZE: number = 16;
const NOTICE_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTICE_ICON_SIZE} color={colors.amberLight} />;

function chipLabelOf(chip: SafetySpotChip): string {
  if (chip.isUnknown) {
    return `${chip.label} ${NavigationLabel.CHIP_UNKNOWN_LABEL}`;
  }
  return `${chip.label} ${chip.countText}`;
}

export function SafetySpotChips({ data, onPressChip }: Props): ReactElement {
  const chipViews: ReactElement[] = data.chips.map((chip: SafetySpotChip): ReactElement => {
    if (chip.isUnknown) {
      return (
        <View key={chip.type} style={styles.chipUnknown} accessible accessibilityLabel={chipLabelOf(chip)}>
          <View style={styles.iconUnknown}>
            <Icon name={SPOT_LOOKS[chip.type].icon} size={CHIP_ICON_SIZE} color={colors.textMuted} />
          </View>
          <Text style={styles.textUnknown}>{`${chip.label} ${chip.countText}`}</Text>
        </View>
      );
    }
    return (
      <Pressable
        key={chip.type} onPress={() => onPressChip(chip.type)} hitSlop={CHIP_HIT_SLOP} accessibilityRole="button"
        accessibilityLabel={chipLabelOf(chip)}
        style={({ pressed }: PressableStateCallbackType) => [styles.chip, styleWhen(pressed, styles.pressed)]}
      >
        <View style={[SPOT_LOOKS[chip.type].circle, styles.icon]}>
          <Icon name={SPOT_LOOKS[chip.type].icon} size={CHIP_ICON_SIZE} color={colors.primaryDeep} />
        </View>
        <Text style={styles.text}>{`${chip.label} ${chip.countText}`}</Text>
      </Pressable>
    );
  });
  const unknownNoticeView = (): ReactElement | null => {
    if (data.unknownNotice === "") {
      return null;
    }
    return (
      <View style={styles.notice} accessibilityRole="alert">
        {NOTICE_ICON}
        <Text style={styles.noticeText}>{data.unknownNotice}</Text>
      </View>
    );
  };

  return (
    <View style={styles.root} pointerEvents="box-none">
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}
        accessibilityLabel={NavigationLabel.CHIPS}
      >
        {chipViews}
      </ScrollView>
      {unknownNoticeView()}
    </View>
  );
}
