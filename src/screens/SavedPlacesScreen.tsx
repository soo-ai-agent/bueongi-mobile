import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppTab, BottomTabBar } from "../components/BottomTabBar";
import { SavedPlacesSection } from "../components/SavedPlacesSection";
import type { RootStackParamList } from "../navigationTypes";
import { SavedPlaceKey } from "../types";
import { styles } from "./SavedPlacesScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "SavedPlaces">;

export function SavedPlacesScreen({ navigation }: Props) {
  const registerPlace = (key: SavedPlaceKey): void => {
    navigation.navigate("PlaceSearch", { saveAs: key });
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SavedPlacesSection onRegister={registerPlace} />
      </ScrollView>

      <BottomTabBar active={AppTab.PLACES} />
    </SafeAreaView>
  );
}
