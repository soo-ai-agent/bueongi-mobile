import { useCallback, useState } from "react";
import { EntryStep } from "../enums/entryStep";
import { entryStepOf, type EntryNeeds } from "../services/entryStep";

export interface EntryFlowStart {
  shouldAskLocation: boolean;
  needsConsent: boolean;
  needsAdTracking: boolean;
}

export interface EntryFlow {
  entryStep: EntryStep;
  canReturnToLocation: boolean;
  finishLocation: () => void;
  postponeLocation: () => void;
  returnToLocation: () => void;
  finishConsent: () => void;
  finishAdTracking: () => void;
}

export function useEntryFlow({ shouldAskLocation, needsConsent, needsAdTracking }: EntryFlowStart): EntryFlow {
  const [needs, setNeeds] = useState<EntryNeeds>({
    isAskingLocation: shouldAskLocation, needsConsent, needsAdTracking
  });
  const [canReturnToLocation, setCanReturnToLocation] = useState<boolean>(false);

  const finishLocation: () => void = useCallback((): void => {
    setCanReturnToLocation(false);
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, isAskingLocation: false }));
  }, []);

  const postponeLocation: () => void = useCallback((): void => {
    setCanReturnToLocation(true);
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, isAskingLocation: false }));
  }, []);

  const returnToLocation: () => void = useCallback((): void => {
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, isAskingLocation: true }));
  }, []);

  const finishConsent: () => void = useCallback((): void => {
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, needsConsent: false }));
  }, []);

  const finishAdTracking: () => void = useCallback((): void => {
    setNeeds((previous: EntryNeeds): EntryNeeds => ({ ...previous, needsAdTracking: false }));
  }, []);

  return {
    entryStep: entryStepOf(needs), canReturnToLocation, finishLocation, postponeLocation, returnToLocation,
    finishConsent, finishAdTracking
  };
}
