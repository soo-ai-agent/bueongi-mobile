import type { ReactElement } from "react";
import { ScrollView, Text, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { NavigationLabel } from "../enums/navigation";
import type { SafetySpotChip, SafetySpotChips as SafetySpotChipsData } from "../types/navigation";
import { SPOT_LOOKS } from "./SafetySpotBadge.styles";
import { styles } from "./SafetySpotChips.styles";

interface Props {
  data: SafetySpotChipsData;
}

const CHIP_ICON_SIZE: number = 13;
const NOTICE_ICON_SIZE: number = 16;
const NOTICE_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTICE_ICON_SIZE} color={colors.amberLight} />;

function chipLabelOf(chip: SafetySpotChip): string {
  return `${chip.label} ${chip.isUnknown ? NavigationLabel.CHIP_UNKNOWN_LABEL : chip.countText}`;
}

export function SafetySpotChips({ data }: Props): ReactElement {
  const chipViews: ReactElement[] = data.chips.map((chip: SafetySpotChip): ReactElement => (
    <View
      key={chip.type} style={chip.isUnknown ? styles.chipUnknown : styles.chip} accessible
      accessibilityLabel={chipLabelOf(chip)}
    >
      <View style={chip.isUnknown ? styles.iconUnknown : [SPOT_LOOKS[chip.type].circle, styles.icon]}>
        <Icon
          name={SPOT_LOOKS[chip.type].icon} size={CHIP_ICON_SIZE}
          color={chip.isUnknown ? colors.textMuted : colors.primaryDeep}
        />
      </View>
      <Text style={chip.isUnknown ? styles.textUnknown : styles.text}>{`${chip.label} ${chip.countText}`}</Text>
    </View>
  ));

  return (
    <View style={styles.root} pointerEvents="box-none">
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}
        accessibilityLabel={NavigationLabel.CHIPS}
      >
        {chipViews}
      </ScrollView>
      {data.unknownNotice === "" ? null : (
        <View style={styles.notice} accessibilityRole="alert">
          {NOTICE_ICON}
          <Text style={styles.noticeText}>{data.unknownNotice}</Text>
        </View>
      )}
    </View>
  );
}
