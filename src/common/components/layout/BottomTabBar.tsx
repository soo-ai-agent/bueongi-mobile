import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTabNavigation, type TabNavigation, type TabTarget } from "../../hooks/useTabNavigation";
import { styles } from "./BottomTabBar.styles";
import { AppTab, TabIcon, TabLabel } from "../../enums/navigation";

interface TabMeta extends TabTarget {
  icon: TabIcon;
  label: TabLabel;
}

const TABS: TabMeta[] = [
  { key: AppTab.HOME, screen: "Home", icon: TabIcon.HOME, label: TabLabel.HOME },
  { key: AppTab.PLACES, screen: "SavedPlaces", icon: TabIcon.PLACES, label: TabLabel.PLACES },
  { key: AppTab.ME, screen: "Guardians", icon: TabIcon.ME, label: TabLabel.ME },
];

export function BottomTabBar({ active }: { active: AppTab }): ReactElement {
  const { goToTab }: TabNavigation = useTabNavigation(active);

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
