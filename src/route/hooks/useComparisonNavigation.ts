import { useRef } from "react";
import type { RefObject } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { NativeDestination, RouteOption, DestinationSelection } from "../../common/types/types";
import { OriginStatus } from "../enums/origin";
import { makeCarriedOrigin } from "../lib/origin";
import { getDestinationName } from "../services/routeComparison";
import type { OriginState } from "../types/origin";

interface RouteComparisonNavigationParams {
  originState: OriginState;
  destination: DestinationSelection;
  saveRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

export interface RouteComparisonNavigation {
  startRoute: (option: RouteOption) => Promise<void>;
  openDestinationSearch: () => Promise<void>;
  openDestinationChange: () => void;
  pickOrigin: () => void;
  findRouteToPlace: (place: NativeDestination) => void;
}

/**
 * 경로 비교 화면에서 다른 화면으로 이동하는 함수를 만듭니다.
 *
 * @param params 출발지, 목적지와 목적지 저장 함수
 * @returns 안내 시작, 목적지 검색과 변경, 출발지 선택 함수
 */
export function useComparisonNavigation(params: RouteComparisonNavigationParams): RouteComparisonNavigation {
  const { originState, destination, saveRecent, clearSelected }: RouteComparisonNavigationParams = params;
  const navigation: NativeStackNavigationProp<RootStackParamList> =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const isSelectingRef: RefObject<boolean> = useRef<boolean>(false);

  const startRoute = async (option: RouteOption): Promise<void> => {
    if (originState.status !== OriginStatus.READY) {
      return;
    }
    if (!destination.isSelected) {
      return;
    }
    if (isSelectingRef.current) {
      return;
    }

    isSelectingRef.current = true;
    try {
      await saveRecent(destination.destination);
      navigation.navigate("Navigation", {
        route: option,
        origin: originState.origin.position,
        destination: destination.destination,
      });
    } finally {
      isSelectingRef.current = false;
    }
  };

  const openDestinationSearch = async (): Promise<void> => {
    await clearSelected();
    navigation.navigate("PlaceSearch", {
      mode: PlaceSearchMode.DESTINATION,
      origin: { source: OriginSource.NONE },
      keyword: "",
    });
  };

  const openDestinationChange = (): void => {
    navigation.navigate("PlaceSearch", {
      mode: PlaceSearchMode.DESTINATION,
      origin: makeCarriedOrigin(originState),
      keyword: getDestinationName(destination),
    });
  };

  const pickOrigin = (): void => navigation.navigate("PlaceSearch", { mode: PlaceSearchMode.ORIGIN });

  const findRouteToPlace = (place: NativeDestination): void => {
    navigation.push("RouteComparison", { destination: place, origin: makeCarriedOrigin(originState) });
  };

  return { startRoute, openDestinationSearch, openDestinationChange, pickOrigin, findRouteToPlace };
}
