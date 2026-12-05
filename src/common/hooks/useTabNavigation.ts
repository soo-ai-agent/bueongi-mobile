import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppTab } from "../enums/navigation";
import type { RootStackParamList } from "../types/navigationTypes";

export interface TabTarget {
  key: AppTab;
  screen: "Home" | "SavedPlaces" | "Guardians";
}

export interface TabNavigation {
  goToTab: (tab: TabTarget) => void;
}

export function useTabNavigation(active: AppTab): TabNavigation {
  const navigation: NativeStackNavigationProp<RootStackParamList> =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const goToTab = (tab: TabTarget): void => {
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

  return { goToTab };
}
