import { useEffect, useState } from "react";
import { clearPickedDestination, loadPickedDestination } from "../api/placeStorage";
import { saveRecentDestination } from "../services/recentDestinations";
import type { NativeDestination, DestinationPick } from "../../common/types/types";
import { NO_DESTINATION } from "../../common/lib/destinationPick";

export interface PickedDestination {
  destination: DestinationPick;
  saveRecent: (destination: NativeDestination) => Promise<void>;
  clearPicked: () => Promise<void>;
}

function pickDestination(fromParam: DestinationPick, fromStorage: DestinationPick): DestinationPick {
  if (fromParam.isPicked) {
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
export function usePickedDestination(paramDestination: DestinationPick): PickedDestination {
  const [storedDestination, setStoredDestination] = useState<DestinationPick>(NO_DESTINATION);
  const hasParamDestination: boolean = paramDestination.isPicked;

  useEffect(() => {
    if (hasParamDestination) {
      return;
    }

    let isActive: boolean = true;
    void loadPickedDestination().then((loaded: DestinationPick) => {
      if (isActive && loaded.isPicked) {
        setStoredDestination(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, [hasParamDestination]);

  const clearPicked = async (): Promise<void> => {
    await clearPickedDestination();
  };

  const destination: DestinationPick = pickDestination(paramDestination, storedDestination);

  return { destination, saveRecent: saveRecentDestination, clearPicked };
}
