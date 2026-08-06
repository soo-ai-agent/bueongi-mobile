import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Share, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { loadContacts, type EmergencyContact } from "../storage";
import type { RootStackParamList } from "../navigationTypes";
import { showInterstitial } from "../ads/interstitial";
import { NativeAdCard } from "../components/NativeAdCard";
import { ADMOB_NATIVE_ID } from "../config";
import { styles } from "./ArrivalCompleteScreen.styles";
type Props = NativeStackScreenProps<RootStackParamList, "Arrived">;
function composeArrivalMessage(destinationName: string): string {
  const where: string = destinationName.trim() || "목적지";
  return `[부엉이 안심귀가] ${where}에 안전하게 도착했습니다.`;
}

export function ArrivalCompleteScreen({ navigation, route }: Props) {
  const destinationName: string = route.params?.destinationName ?? "";
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact>();

  useEffect(() => {
    let active: boolean = true;
    loadContacts().then((contacts) => {
      if (active) {
        setPrimaryContact(contacts[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const goHome = () => {
    showInterstitial();
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  };

  const handleNotifyArrival = async () => {
    try {
      await Share.share({ message: composeArrivalMessage(destinationName) });
    } catch {
      Alert.alert("알림", "알림 전송에 실패했어요. 다시 시도해 주세요.");
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.owlBadge}>
            <Text style={styles.owl}>🦉</Text>
            <View style={styles.checkBadge}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
          </View>
          <Text style={styles.title}>안전하게 도착했어요!</Text>
          <Text style={styles.subtitle}>
            {primaryContact
              ? `${primaryContact.name} 보호자에게\n귀가 완료를 알려 보세요.`
              : "귀가가 완료되었어요.\n오늘도 안전하게 도착했어요."}
          </Text>

          {primaryContact ? (
            <PrimaryButton
              label="↗  보호자에게 귀가 알리기"
              onPress={handleNotifyArrival}
            />
          ) : (
            <PrimaryButton
              label="☎  보호자 등록하기"
              onPress={() => navigation.navigate("EmergencyContacts")}
            />
          )}
        </View>
        <View style={styles.adSection}>
          <View style={styles.adHeader}>
            <Text style={styles.adBadge}>광고</Text>
            <Text style={styles.adSponsored}>Sponsored</Text>
          </View>
          <View style={styles.adBody}>
            <View style={styles.adIcon}>
              <Text style={styles.adIconText}>📣</Text>
            </View>
            <Text style={styles.adTitle}>전면 광고 자리</Text>
            <Text style={styles.adDesc}>
              귀가 완료 후 전면광고가 표시될 자리입니다.{"\n"}아직 광고는
              연결되지 않았어요(자리표시자).
            </Text>
          </View>
        </View>

        {/* 네이티브 고급형 광고 — 홈이 지도·검색 전용이 되며 이 화면으로 옮겨온 지면. */}
        <NativeAdCard admobNativeId={ADMOB_NATIVE_ID} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={goHome}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.homeButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.homeButtonText}>⌂ 홈으로 돌아가기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function PrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
