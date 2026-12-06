import { useRef } from "react";
import type { RefObject } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { NativeDestination, RouteOption } from "../../common/types/types";
import type { DestinationSelection } from "../../place/types/place";
import { OriginStatus } from "../enums/origin";
import { originNameOf, toCarriedOrigin } from "../lib/origin";
import { destinationNameOf } from "../services/routeComparison";
import type { OriginState } from "../types/origin";

interface RouteComparisonNavigationParams {
  originState: OriginState;
  destination: DestinationSelection;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

export interface RouteComparisonNavigation {
  selectRoute: (option: RouteOption) => Promise<void>;
  searchDestination: () => Promise<void>;
  changeDestination: () => void;
  pickOrigin: () => void;
}

export function useRouteComparisonNavigation(params: RouteComparisonNavigationParams): RouteComparisonNavigation {
  const { originState, destination, commitRecent, clearSelected }: RouteComparisonNavigationParams = params;
  const navigation: NativeStackNavigationProp<RootStackParamList> =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const isSelectingRef: RefObject<boolean> = useRef<boolean>(false);

  const selectRoute = async (option: RouteOption): Promise<void> => {
    if (originState.status !== OriginStatus.READY || !destination.isSelected || isSelectingRef.current) {
      return;
    }
    isSelectingRef.current = true;
    try {
      await commitRecent(destination.destination);
      navigation.navigate("RouteDetail", {
        route: option, origin: originState.origin.position, originName: originNameOf(originState.origin),
        destination: destination.destination
      });
    } finally {
      isSelectingRef.current = false;
    }
  };

  const searchDestination = async (): Promise<void> => {
    await clearSelected();
    navigation.navigate("PlaceSearch", {
      mode: PlaceSearchMode.DESTINATION, origin: { source: OriginSource.NONE }, keyword: ""
    });
  };

  const changeDestination = (): void => {
    navigation.navigate("PlaceSearch", {
      mode: PlaceSearchMode.DESTINATION, origin: toCarriedOrigin(originState),
      keyword: destinationNameOf(destination)
    });
  };

  const pickOrigin = (): void => navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.ORIGIN });

  return { selectRoute, searchDestination, changeDestination, pickOrigin };
}
