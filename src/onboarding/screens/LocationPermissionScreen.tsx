import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "../components/PrimaryButton";
import { LocationPermissionLabel } from "../enums/locationPermission";
import { useLocationPermission, type LocationPermission } from "../hooks/useLocationPermission";
import { LOCATION_PERMISSION_SLIDE } from "../lib/onboardingSlides";
import { styles } from "./LocationPermissionScreen.styles";

export function LocationPermissionScreen({ onDone }: { onDone: () => void }): ReactElement {
  const { canAskAgain, requestPermission, openSettings }: LocationPermission = useLocationPermission(onDone);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <View style={styles.heroCircle}>
          <Text style={styles.heroEmoji}>{LOCATION_PERMISSION_SLIDE.emoji}</Text>
        </View>
        <Text style={styles.title}>{LOCATION_PERMISSION_SLIDE.title}</Text>
        <Text style={styles.description}>{LOCATION_PERMISSION_SLIDE.description}</Text>
        {!canAskAgain && <Text style={styles.settingsHint}>{LocationPermissionLabel.SETTINGS_HINT}</Text>}
      </View>

      <View style={styles.footer}>
        {canAskAgain ? (
          <PrimaryButton label={LocationPermissionLabel.ALLOW} onPress={requestPermission} />
        ) : (
          <PrimaryButton label={LocationPermissionLabel.OPEN_SETTINGS} onPress={openSettings} />
        )}
        <Pressable onPress={onDone} accessibilityRole="button">
          <Text style={styles.textLink}>{LocationPermissionLabel.LATER}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
