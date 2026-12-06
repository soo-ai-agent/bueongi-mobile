import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "../components/PrimaryButton";
import { LocationPermissionLabel } from "../enums/locationPermission";
import { useLocationPermission, type LocationPermission } from "../hooks/useLocationPermission";
import { styles } from "./LocationPermissionScreen.styles";

export function LocationPermissionScreen({ onDone }: { onDone: () => void }): ReactElement {
  const permission: LocationPermission = useLocationPermission(onDone);
  const { buttonLabel, isButtonDisabled, settingsHint, pressButton }: LocationPermission = permission;

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <View style={styles.heroCircle}>
          <Text style={styles.heroEmoji}>{LocationPermissionLabel.EMOJI}</Text>
        </View>
        <Text style={styles.title}>{LocationPermissionLabel.TITLE}</Text>
        <Text style={styles.description}>{LocationPermissionLabel.DESCRIPTION}</Text>
        {settingsHint !== "" && <Text style={styles.settingsHint}>{settingsHint}</Text>}
      </View>

      <View style={styles.footer}>
        <PrimaryButton label={buttonLabel} onPress={pressButton} isDisabled={isButtonDisabled} />
        <Pressable onPress={onDone} accessibilityRole="button">
          <Text style={styles.textLink}>{LocationPermissionLabel.LATER}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
