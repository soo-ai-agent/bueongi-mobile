import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types/navigationTypes";
import { styles } from "./BottomTabBar.styles";
import { AppTab } from "../../enums/navigation";

interface TabMeta {
  key: AppTab;
  screen: "Home" | "SavedPlaces" | "EmergencyContacts";
  icon: string;
  label: string;
}

const TABS: TabMeta[] = [
  { key: AppTab.HOME, screen: "Home", icon: "⌂", label: "홈" },
  { key: AppTab.PLACES, screen: "SavedPlaces", icon: "⭐", label: "자주 가는 곳" },
  { key: AppTab.ME, screen: "EmergencyContacts", icon: "👥", label: "내 정보" },
];

export function BottomTabBar({ active }: { active: AppTab }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]} pointerEvents="box-none">
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive: boolean = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (isActive) {
                  return;
                }
                if (tab.screen === "Home") {
                  navigation.popTo("Home");
                } else if (active === AppTab.HOME) {
                  navigation.navigate(tab.screen);
                } else {
                  navigation.replace(tab.screen);
                }
              }}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.item,
                isActive && styles.itemActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={isActive ? styles.iconActive : styles.icon}>{tab.icon}</Text>
              <Text style={isActive ? styles.labelActive : styles.label}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
