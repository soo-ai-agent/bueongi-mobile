import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { LocationPermissionLabel } from "../enums/locationPermission";
import { useLocationPermission, type LocationPermission } from "../hooks/useLocationPermission";
import { LOCATION_USES, type LocationUse } from "../lib/locationUses";
import { HERO_ICON_SIZE, USE_ICON_SIZE, styles } from "./PermissionScreen.styles";

const HERO_ICON: ReactElement = <Icon name={IconName.NAVIGATE} size={HERO_ICON_SIZE} color={colors.primary} />;

const USE_ROWS: ReactElement[] = LOCATION_USES.map((use: LocationUse) => (
  <View key={use.title} style={styles.use}>
    <View style={styles.useCircle}>
      <Icon name={use.icon} size={USE_ICON_SIZE} color={colors.primary} />
    </View>
    <View style={styles.useTexts}>
      <Text style={styles.useTitle}>{use.title}</Text>
      <Text style={styles.useText}>
        {use.text}
        <Text style={styles.useEmphasis}>{use.emphasis}</Text>
        {use.textAfter}
      </Text>
    </View>
  </View>
));

interface Props {
  onDone: () => void;
  onLater: () => void;
}

export function PermissionScreen({ onDone, onLater }: Props): ReactElement {
  const { buttonLabel, isButtonDisabled, settingsHint, pressButton }: LocationPermission =
    useLocationPermission(onDone);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <View style={styles.heroCircle}>{HERO_ICON}</View>
        <Text style={styles.title}>{LocationPermissionLabel.TITLE}</Text>
        <Text style={styles.description}>{LocationPermissionLabel.DESCRIPTION}</Text>
      </View>

      <View style={styles.card}>
        {USE_ROWS}
        <Text style={styles.footnote}>{LocationPermissionLabel.FOOTNOTE}</Text>
      </View>

      {settingsHint !== "" ? <Text style={styles.settingsHint}>{settingsHint}</Text> : <></>}

      <View style={styles.footer}>
        <Button {...BASIC_BUTTON} label={buttonLabel} onPress={pressButton} disabled={isButtonDisabled} />
        <Button
          {...BASIC_BUTTON}
          label={LocationPermissionLabel.LATER}
          variant={ButtonVariant.TEXT}
          onPress={onLater}
        />
      </View>
    </SafeAreaView>
  );
}
