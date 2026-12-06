import { useEffect, useState } from "react";
import { GuardianListStatus, GuardianLoadStatus } from "../enums/emergency";
import { loadGuardiansUntilCancelled } from "../services/guardianLoad";
import type { Guardian, GuardianLoad } from "../types/emergency";

export interface GuardianList {
  guardians: Guardian[];
  listStatus: GuardianListStatus;
  replaceGuardians: (guardians: Guardian[]) => void;
  reloadGuardians: () => void;
}

export function useGuardianList(): GuardianList {
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [listStatus, setListStatus] = useState<GuardianListStatus>(GuardianListStatus.LOADING);
  const [loadRequestCount, setLoadRequestCount] = useState<number>(0);

  const replaceGuardians = (replaced: Guardian[]): void => {
    setGuardians(replaced);
    setListStatus(GuardianListStatus.LOADED);
  };

  const reloadGuardians = (): void => {
    setListStatus(GuardianListStatus.LOADING);
    setLoadRequestCount((count: number): number => count + 1);
  };

  useEffect(() => {
    return loadGuardiansUntilCancelled((loaded: GuardianLoad): void => {
      switch (loaded.status) {
        case GuardianLoadStatus.UNREADABLE:
          setListStatus(GuardianListStatus.UNREADABLE);
          return;
        case GuardianLoadStatus.LOADED:
          setGuardians(loaded.guardians);
          setListStatus(GuardianListStatus.LOADED);
          return;
        default: {
          const unhandled: never = loaded;
          return unhandled;
        }
      }
    });
  }, [loadRequestCount]);

  return { guardians, listStatus, replaceGuardians, reloadGuardians };
}
