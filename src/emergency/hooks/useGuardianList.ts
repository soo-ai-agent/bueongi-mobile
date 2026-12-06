import { useEffect, useState } from "react";
import { GuardianListStatus, GuardianLoadStatus } from "../enums/emergency";
import { loadGuardiansUntilCancelled } from "../services/guardianLoad";
import { hasGuardianRoom } from "../services/guardianRegistration";
import { removeGuardianWithNotice } from "../services/guardianRemoval";
import type { Guardian, GuardianLoad } from "../types/emergency";

export interface GuardianList {
  guardians: Guardian[];
  listStatus: GuardianListStatus;
  isGuardianListEmpty: boolean;
  canAddGuardian: boolean;
  replaceGuardians: (guardians: Guardian[]) => void;
  reloadGuardians: () => void;
  removeGuardianById: (guardianId: number) => Promise<void>;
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

  const removeGuardianById = (guardianId: number): Promise<void> =>
    removeGuardianWithNotice(guardianId, replaceGuardians);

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

  return {
    guardians,
    listStatus,
    isGuardianListEmpty: guardians.length === 0,
    canAddGuardian: listStatus === GuardianListStatus.LOADED && hasGuardianRoom(guardians.length),
    replaceGuardians,
    reloadGuardians,
    removeGuardianById,
  };
}
