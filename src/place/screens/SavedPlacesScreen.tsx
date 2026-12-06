import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { AppTab, PlaceSearchMode } from "../../common/enums/navigation";
import { SavedPlaceLabel } from "../enums/savedPlaceForm";
import { SavedPlacesSection } from "../components/SavedPlacesSection";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { styles } from "./SavedPlacesScreen.styles";
import type { SavedPlace } from "../types/place";

type Props = NativeStackScreenProps<RootStackParamList, "SavedPlaces">;

export function SavedPlacesScreen({ navigation }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const registerPlace = (savedPlace: SavedPlace): void => {
    navigation.navigate("PlaceSearch", {
      mode: PlaceSearchMode.SAVE_AS, savedPlaceId: savedPlace.id, label: savedPlace.label
    });
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={SavedPlaceLabel.BACK}
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>{SavedPlaceLabel.BACK_ICON}</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{SavedPlaceLabel.TITLE}</Text>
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
