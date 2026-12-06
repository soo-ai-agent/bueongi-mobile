import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation } from "../../common/types/types";
import { locationFailureMessageOf, type HomeMap } from "../services/homeMap";
import { useDoubleBackExit } from "./useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "./useHomeDestinations";
import { useHomeInsets, type HomeInsets } from "./useHomeInsets";
import { useHomeMap } from "./useHomeMap";
import { useLocationFailureNotice } from "./useLocationFailureNotice";

export interface HomeScreenState extends HomeDestinations, HomeInsets {
  homeMap: HomeMap;
  deviceDirection: number;
}

export function useHomeScreen(navigation: NativeStackNavigationProp<RootStackParamList, "Home">): HomeScreenState {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  const homeMap: HomeMap = useHomeMap(userLocation);
  useLocationFailureNotice(homeMap.isLocated, locationFailureMessageOf(userLocation));
  const deviceDirection: number = useDeviceDirection();
  const destinations: HomeDestinations = useHomeDestinations(navigation, userLocation);
  const insets: HomeInsets = useHomeInsets();

  return { ...destinations, ...insets, homeMap, deviceDirection };
}
