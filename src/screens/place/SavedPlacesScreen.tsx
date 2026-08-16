import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BottomTabBar } from "../../components/common/BottomTabBar";
import { AppTab } from "../../enums/route/navigation";
import { SavedPlacesSection } from "../../components/place/SavedPlacesSection";
import type { RootStackParamList } from "../../types/route/navigationTypes";
import { styles } from "./SavedPlacesScreen.styles";
import { SavedPlaceKey } from "../../enums/place/place";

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
