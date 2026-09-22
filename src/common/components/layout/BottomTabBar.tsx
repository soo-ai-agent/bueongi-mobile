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

/** 최상위 3화면(홈·자주 가는 곳·내 정보) 공용 하단 탭 — 과업 흐름 화면(검색·경로·길안내)에는 두지 않는다. */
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
                // 탭은 형제 화면이다 — push 로 쌓으면 뒤로가기가 방문한 탭을 전부 되밟는다.
                // 홈은 항상 스택 뿌리: 홈 탭이면 뿌리까지 걷어내고, 홈 위에서는 한 장만 얹고,
                // 탭끼리 오갈 때는 현재 장을 교체해 스택을 [홈, 현재 탭] 두 장으로 유지한다.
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
