import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types/navigationTypes";
import { styles } from "./BottomTabBar.styles";
import { AppTab } from "../../enums/navigation";

interface TabMeta {
  key: AppTab;
  screen: "Home" | "SavedPlaces" | "Guardians";
  icon: string;
  label: string;
}

const TABS: TabMeta[] = [
  { key: AppTab.HOME, screen: "Home", icon: "⌂", label: "홈" },
  { key: AppTab.PLACES, screen: "SavedPlaces", icon: "⭐", label: "저장한 장소" },
  { key: AppTab.ME, screen: "Guardians", icon: "👥", label: "내 정보" },
];

export function BottomTabBar({ active }: { active: AppTab }): ReactElement {
  const navigation: NativeStackNavigationProp<RootStackParamList> =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const goToTab = (tab: TabMeta): void => {
    if (tab.key === active) {
      return;
    }
    if (tab.screen === "Home") {
      navigation.popTo("Home");
    } else if (active === AppTab.HOME) {
      navigation.navigate(tab.screen);
    } else {
      navigation.replace(tab.screen);
    }
  };

  const tabButtons: ReactElement[] = [];
  for (const tab of TABS) {
    const isActive: boolean = tab.key === active;
    tabButtons.push(
      <Pressable
        key={tab.key}
        onPress={() => goToTab(tab)}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}
        style={({ pressed }: PressableStateCallbackType) => [
          styles.item, isActive && styles.itemActive, pressed && styles.pressed,
        ]}
      >
        <Text style={isActive ? styles.iconActive : styles.icon}>{tab.icon}</Text>
        <Text style={isActive ? styles.labelActive : styles.label}>{tab.label}</Text>
      </Pressable>,
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]} pointerEvents="box-none">
      <View style={styles.bar}>{tabButtons}</View>
    </SafeAreaView>
  );
}
