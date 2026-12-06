import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource } from "../../common/enums/route";
import type { PlaceSearchParams, SelectedRouteParams } from "../../common/types/navigationTypes";
import type { NativeDestination, RouteOption } from "../../common/types/types";
import type { DestinationSelection } from "../../place/types/place";
import { OriginStatus } from "../enums/origin";
import { originNameOf, toCarriedOrigin } from "../lib/origin";
import { destinationNameOf } from "../services/routeComparison";
import type { OriginState } from "../types/origin";

interface RouteComparisonActionsParams {
  originState: OriginState;
  destination: DestinationSelection;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
  onRouteSelected: (selected: SelectedRouteParams) => void;
  goToPlaceSearch: (params: PlaceSearchParams) => void;
}

export interface RouteComparisonActions {
  selectRoute: (option: RouteOption) => Promise<void>;
  searchDestination: () => Promise<void>;
  changeDestination: () => void;
  pickOrigin: () => void;
}

export function useRouteComparisonActions(params: RouteComparisonActionsParams): RouteComparisonActions {
  const {
    originState, destination, commitRecent, clearSelected, onRouteSelected, goToPlaceSearch
  }: RouteComparisonActionsParams = params;

  const selectRoute = async (option: RouteOption): Promise<void> => {
    if (originState.status !== OriginStatus.READY || !destination.isSelected) {
      return;
    }
    await commitRecent(destination.destination);
    onRouteSelected({
      route: option, origin: originState.origin.position, originName: originNameOf(originState.origin),
      destination: destination.destination
    });
  };

  const searchDestination = async (): Promise<void> => {
    await clearSelected();
    goToPlaceSearch({ mode: PlaceSearchMode.DESTINATION, origin: { source: OriginSource.NONE }, keyword: "" });
  };

  const changeDestination = (): void => {
    goToPlaceSearch({
      mode: PlaceSearchMode.DESTINATION, origin: toCarriedOrigin(originState),
      keyword: destinationNameOf(destination)
    });
  };

  const pickOrigin = (): void => goToPlaceSearch({ mode: PlaceSearchMode.ORIGIN });

  return { selectRoute, searchDestination, changeDestination, pickOrigin };
}
