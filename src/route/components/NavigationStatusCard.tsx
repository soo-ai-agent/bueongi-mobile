import type { ReactElement } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { FlyingOwl } from "../../common/components/FlyingOwl";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { NavigationLabel, NavigationMode } from "../enums/navigation";
import type { RemainingDisplay } from "../types/navigation";
import { styles } from "./NavigationStatusCard.styles";

interface Props {
  mode: NavigationMode;
  remainingDisplay: RemainingDisplay;
  onEmergency: () => void;
}

const WEAK_ICON_SIZE: number = 22;
const DIVIDER: ReactElement = <View style={styles.divider} />;
const REROUTING_CARD: ReactElement = (
  <View style={styles.card} accessibilityRole="alert">
    <View style={styles.row}>
      <ActivityIndicator color={colors.orangeLight} style={styles.spinner} />
      <View style={styles.texts}>
        <Text style={styles.warningCaption}>{NavigationLabel.REROUTING_CAPTION}</Text>
        <Text style={styles.warningHeadline}>{NavigationLabel.REROUTING_HEADLINE}</Text>
      </View>
    </View>
  </View>
);
const WEAK_GPS_CARD: ReactElement = (
  <View style={styles.card} accessibilityRole="alert">
    <View style={styles.row}>
      <View style={styles.weakIcon}>
        <Icon name={IconName.SIGNAL} size={WEAK_ICON_SIZE} color={colors.orangeLight} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.warningCaption}>{NavigationLabel.WEAK_GPS_CAPTION}</Text>
        <Text style={styles.warningHeadline}>{NavigationLabel.WEAK_GPS_HEADLINE}</Text>
      </View>
    </View>
    {DIVIDER}
    <Text style={styles.info}>{NavigationLabel.WEAK_GPS_HINT}</Text>
  </View>
);
const NEAR_CARD: ReactElement = (
  <View style={styles.card}>
    <View style={styles.row}>
      <FlyingOwl style={styles.owl} active />
      <View style={styles.texts}>
        <Text style={styles.caption}>{NavigationLabel.OWL_WITH}</Text>
        <Text style={styles.headline}>{NavigationLabel.ALMOST_THERE}</Text>
      </View>
    </View>
  </View>
);

export function NavigationStatusCard({ mode, remainingDisplay, onEmergency }: Props): ReactElement {
  switch (mode) {
    case NavigationMode.REROUTING:
      return REROUTING_CARD;
    case NavigationMode.WEAK_GPS:
      return WEAK_GPS_CARD;
    case NavigationMode.NEAR_DESTINATION:
      return NEAR_CARD;
    case NavigationMode.GUIDING:
      return (
        <View style={styles.card}>
          <View style={styles.row}>
            <FlyingOwl style={styles.owl} active />
            <View style={styles.texts}>
              <Text style={styles.caption}>{NavigationLabel.OWL_WITH}</Text>
              <Text style={styles.headline} numberOfLines={1} adjustsFontSizeToFit>
                {remainingDisplay.headline}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onEmergency}
              accessibilityRole="button"
              accessibilityLabel={NavigationLabel.EMERGENCY}
              activeOpacity={PRESSED_OPACITY}
              style={styles.emergencyButton}
            >
              <Text style={styles.emergencyNumber}>{NavigationLabel.EMERGENCY_NUMBER}</Text>
              <Text style={styles.emergencyReport}>{NavigationLabel.EMERGENCY_REPORT}</Text>
            </TouchableOpacity>
          </View>
          {DIVIDER}
          <Text style={styles.info}>{remainingDisplay.infoText}</Text>
        </View>
      );
    default: {
      const missed: never = mode;
      return missed;
    }
  }
}
