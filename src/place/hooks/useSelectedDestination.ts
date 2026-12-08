import { useEffect, useState } from "react";
import { clearSelectedDestination, loadSelectedDestination } from "../api/placeStorage";
import { commitRecentDestination } from "../services/recentDestinations";
import type { NativeDestination, DestinationSelection } from "../../common/types/types";
import { NO_DESTINATION } from "../../common/lib/destinationSelection";

export interface SelectedDestination {
  destination: DestinationSelection;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

function pickDestination(fromParam: DestinationSelection, fromStorage: DestinationSelection): DestinationSelection {
  if (fromParam.isSelected) {
    return fromParam;
  }
  return fromStorage;
}

/**
 * 화면 인자로 받은 목적지가 없으면 저장된 목적지를 읽어 씁니다.
 *
 * @param paramDestination 화면 인자로 받은 목적지
 * @returns 쓸 목적지와 최근 목적지 기록, 선택 지우기 함수
 */
export function useSelectedDestination(paramDestination: DestinationSelection): SelectedDestination {
  const [storedDestination, setStoredDestination] = useState<DestinationSelection>(NO_DESTINATION);
  const hasParamDestination: boolean = paramDestination.isSelected;

  useEffect(() => {
    if (hasParamDestination) {
      return;
    }

    let isActive: boolean = true;
    void loadSelectedDestination().then((loaded: DestinationSelection) => {
      if (isActive && loaded.isSelected) {
        setStoredDestination(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, [hasParamDestination]);

  const clearSelected = async (): Promise<void> => {
    await clearSelectedDestination();
  };

  const destination: DestinationSelection = pickDestination(paramDestination, storedDestination);

  return { destination, commitRecent: commitRecentDestination, clearSelected };
}
