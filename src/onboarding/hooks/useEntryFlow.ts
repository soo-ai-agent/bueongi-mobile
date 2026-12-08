import { useCallback, useState } from "react";
import { EntryStep } from "../enums/entryStep";
import { getEntryStep, type EntryNeeds } from "../services/entryStep";

export interface EntryFlowStart {
  shouldAskLocation: boolean;
  needsConsent: boolean;
  needsAdTracking: boolean;
}

export interface EntryFlow {
  entryStep: EntryStep;
  canReturnToLocation: boolean;
  finishLocation: () => void;
  askLocationLater: () => void;
  goBackToLocation: () => void;
  finishConsent: () => void;
  finishAdTracking: () => void;
}

/**
 * 위치 권한, 약관 동의, 광고 추적 안내 중 지금 보일 단계를 정합니다.
 *
 * @param start 진입할 때 필요한 단계
 * @returns 현재 단계와 단계를 끝내는 함수
 */
export function useEntryFlow({ shouldAskLocation, needsConsent, needsAdTracking }: EntryFlowStart): EntryFlow {
  const [needs, setNeeds] = useState<EntryNeeds>({
    isAskingLocation: shouldAskLocation,
    needsConsent,
    needsAdTracking,
  });
  const [canReturnToLocation, setCanReturnToLocation] = useState<boolean>(false);

  const finishLocation: () => void = useCallback((): void => {
    setCanReturnToLocation(false);
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, isAskingLocation: false }));
  }, []);

  const askLocationLater: () => void = useCallback((): void => {
    setCanReturnToLocation(true);
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, isAskingLocation: false }));
  }, []);

  const goBackToLocation: () => void = useCallback((): void => {
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, isAskingLocation: true }));
  }, []);

  const finishConsent: () => void = useCallback((): void => {
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, needsConsent: false }));
  }, []);

  const finishAdTracking: () => void = useCallback((): void => {
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, needsAdTracking: false }));
  }, []);

  return {
    entryStep: getEntryStep(needs),
    canReturnToLocation,
    finishLocation,
    askLocationLater,
    goBackToLocation,
    finishConsent,
    finishAdTracking,
  };
}
