import type { ReactElement } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { NativeAdCard } from "../components/NativeAdCard";
import { ArrivalLabel } from "../enums/arrivalComplete";
import { useArrivalComplete } from "../hooks/useArrivalComplete";
import type { ArrivalComplete } from "../hooks/useArrivalComplete";
import { styles } from "./ArrivalCompleteScreen.styles";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";

type Props = NativeStackScreenProps<RootStackParamList, "Arrived">;

export function ArrivalCompleteScreen({ navigation, route }: Props): ReactElement {
  const destinationName: string = route.params.destinationName;
  const goHome = (): void => navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();
  const { subtitle, canNotifyGuardian, notifyArrival, leave }: ArrivalComplete = useArrivalComplete(
    primaryGuardian,
    destinationName,
    goHome,
  );

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.owlBadge}>
            <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.owl} />
            <View style={styles.checkBadge}>
              <Text style={styles.checkMark}>{ArrivalLabel.CHECK_MARK}</Text>
            </View>
          </View>
          <Text style={styles.title}>{ArrivalLabel.TITLE}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          {canNotifyGuardian && (
            <Pressable
              onPress={notifyArrival}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.cta, pressed && styles.pressed]}
            >
              <Text style={styles.ctaText}>{ArrivalLabel.NOTIFY_GUARDIAN}</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.adSlot}>
          <NativeAdCard />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={leave}
          accessibilityRole="button"
          style={({ pressed }: PressableStateCallbackType) => [styles.homeButton, pressed && styles.pressed]}
        >
          <Text style={styles.homeButtonText}>{ArrivalLabel.GO_HOME}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
