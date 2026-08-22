import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { AppTab } from "../../common/enums/navigation";
import { SavedPlacesSection } from "../components/SavedPlacesSection";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { styles } from "./SavedPlacesScreen.styles";
import type { SavedPlaceSlot } from "../../common/types/types";

type Props = NativeStackScreenProps<RootStackParamList, "SavedPlaces">;

export function SavedPlacesScreen({ navigation }: Props) {
  const registerPlace = (slot: SavedPlaceSlot): void => {
    navigation.navigate("PlaceSearch", { saveAs: { slotId: slot.id, label: slot.label } });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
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
