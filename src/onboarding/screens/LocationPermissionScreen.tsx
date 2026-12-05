import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "../components/PrimaryButton";
import { LocationPermissionLabel, LocationPermissionStatus } from "../enums/locationPermission";
import { useLocationPermission, type LocationPermission } from "../hooks/useLocationPermission";
import { LOCATION_PERMISSION_SLIDE } from "../lib/onboardingSlides";
import { styles } from "./LocationPermissionScreen.styles";

function PermissionButton({ status, requestPermission, openSettings }: LocationPermission): ReactElement {
  switch (status) {
    case LocationPermissionStatus.CHECKING:
      return <PrimaryButton label={LocationPermissionLabel.ALLOW} onPress={requestPermission} isDisabled />;
    case LocationPermissionStatus.CAN_ASK:
      return <PrimaryButton label={LocationPermissionLabel.ALLOW} onPress={requestPermission} />;
    case LocationPermissionStatus.NEEDS_SETTINGS:
      return <PrimaryButton label={LocationPermissionLabel.OPEN_SETTINGS} onPress={openSettings} />;
    default: {
      const unhandled: never = status;
      return unhandled;
    }
  }
}

export function LocationPermissionScreen({ onDone }: { onDone: () => void }): ReactElement {
  const permission: LocationPermission = useLocationPermission(onDone);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <View style={styles.heroCircle}>
          <Text style={styles.heroEmoji}>{LOCATION_PERMISSION_SLIDE.emoji}</Text>
        </View>
        <Text style={styles.title}>{LOCATION_PERMISSION_SLIDE.title}</Text>
        <Text style={styles.description}>{LOCATION_PERMISSION_SLIDE.description}</Text>
        {permission.status === LocationPermissionStatus.NEEDS_SETTINGS && (
          <Text style={styles.settingsHint}>{LocationPermissionLabel.SETTINGS_HINT}</Text>
        )}
      </View>

      <View style={styles.footer}>
        <PermissionButton {...permission} />
        <Pressable onPress={onDone} accessibilityRole="button">
          <Text style={styles.textLink}>{LocationPermissionLabel.LATER}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
