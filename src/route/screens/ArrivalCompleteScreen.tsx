import type { ReactElement } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { showInterstitial } from "../../common/lib/ads/interstitial";
import { NativeAdCard } from "../components/NativeAdCard";
import { ADMOB_NATIVE_ID } from "../../common/lib/config";
import { useArrivalComplete } from "../hooks/useArrivalComplete";
import type { ArrivalComplete } from "../hooks/useArrivalComplete";
import { styles } from "./ArrivalCompleteScreen.styles";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";

type Props = NativeStackScreenProps<RootStackParamList, "Arrived">;

export function ArrivalCompleteScreen({ navigation, route }: Props): ReactElement {
  const destinationName: string = route.params.destinationName;
  const { primaryGuardian, notifyArrival }: ArrivalComplete = useArrivalComplete(destinationName);

  const goHome = (): void => {
    showInterstitial();
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.owlBadge}>
            <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.owl} />
            <View style={styles.checkBadge}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
          </View>
          <Text style={styles.title}>안전하게 도착했어요!</Text>
          <Text style={styles.subtitle}>
            {primaryGuardian.isRegistered
              ? `${primaryGuardian.guardian.name} 보호자에게\n도착을 알려 보세요.`
              : "길 안내를 마쳤어요.\n오늘도 안전하게 도착했어요."}
          </Text>

          {primaryGuardian.isRegistered && (
            <Pressable
              onPress={notifyArrival}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.cta, pressed && styles.pressed]}
            >
              <Text style={styles.ctaText}>↗  보호자에게 도착 알리기</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.adSlot}>
          <NativeAdCard admobNativeId={ADMOB_NATIVE_ID} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={goHome}
          accessibilityRole="button"
          style={({ pressed }: PressableStateCallbackType) => [styles.homeButton, pressed && styles.pressed]}
        >
          <Text style={styles.homeButtonText}>⌂ 홈으로 돌아가기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
