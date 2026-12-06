import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useTabNavigation, type TabNavigation, type TabTarget } from "../../hooks/useTabNavigation";
import { Icon } from "../Icon";
import { TAB_ICON_SIZE, styles } from "./BottomTabBar.styles";
import { IconName } from "../../enums/icon";
import { AppTab, TabLabel } from "../../enums/navigation";
import { colors } from "../../lib/theme";

interface TabMeta extends TabTarget {
  icon: IconName;
  label: TabLabel;
}

const TABS: TabMeta[] = [
  { key: AppTab.HOME, screen: "Home", icon: IconName.HOME, label: TabLabel.HOME },
  { key: AppTab.PLACES, screen: "SavedPlaces", icon: IconName.STAR, label: TabLabel.PLACES },
  { key: AppTab.ME, screen: "Guardians", icon: IconName.PERSON, label: TabLabel.ME },
];
const SAFE_EDGES: Edge[] = ["bottom"];
const SELECTED_STATE: AccessibilityState = { selected: true };
const UNSELECTED_STATE: AccessibilityState = { selected: false };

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
        accessibilityState={isActive ? SELECTED_STATE : UNSELECTED_STATE}
        style={({ pressed }: PressableStateCallbackType) => [
          styles.item, isActive ? styles.itemActive : null, pressed ? styles.pressed : null,
        ]}
      >
        <Icon name={tab.icon} size={TAB_ICON_SIZE} color={isActive ? colors.primary : colors.textDim} />
        <Text style={isActive ? styles.labelActive : styles.label}>{tab.label}</Text>
      </Pressable>,
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={SAFE_EDGES} pointerEvents="box-none">
      <View style={styles.bar}>{tabButtons}</View>
    </SafeAreaView>
  );
}
