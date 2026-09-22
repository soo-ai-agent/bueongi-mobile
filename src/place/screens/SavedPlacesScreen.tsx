import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { AppTab } from "../../common/enums/navigation";
import { SavedPlacesSection } from "../components/SavedPlacesSection";
import { encodeRouteParam } from "../../common/lib/routeParams";
import { styles } from "./SavedPlacesScreen.styles";
import type { SavedPlaceSlot } from "../../common/types/types";

export function SavedPlacesScreen() {
  const registerPlace = (slot: SavedPlaceSlot): void => {
    router.push({
      pathname: "/place-search",
      params: { saveAs: encodeRouteParam({ slotId: slot.id, label: slot.label }) },
    });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>자주 가는 장소</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <SavedPlacesSection onRegister={registerPlace} />
      </ScrollView>

      <View style={styles.adSlot}>
        <AdBanner />
      </View>
      <BottomTabBar active={AppTab.PLACES} />
    </SafeAreaView>
  );
}
