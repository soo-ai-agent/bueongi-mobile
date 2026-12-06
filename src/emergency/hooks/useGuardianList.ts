import { useEffect, useState } from "react";
import { loadGuardians } from "../api/guardianStorage";
import { notify } from "../../common/lib/notify";
import { GuardianLoadStatus, GuardianResultMessages } from "../enums/emergency";
import type { Guardian } from "../types/emergency";

export interface GuardianList {
  guardians: Guardian[];
  isLoaded: boolean;
  replaceGuardians: (guardians: Guardian[]) => void;
}

export function useGuardianList(): GuardianList {
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const replaceGuardians = (replaced: Guardian[]): void => {
    setGuardians(replaced);
    setIsLoaded(true);
  };

  useEffect(() => {
    let isActive: boolean = true;
    void loadGuardians().then((loaded) => {
      if (!isActive) {
        return;
      }
      if (loaded.status === GuardianLoadStatus.UNREADABLE) {
        notify.info(GuardianResultMessages.LIST_UNREADABLE);
        return;
      }
      replaceGuardians(loaded.guardians);
    });
    return () => {
      isActive = false;
    };
  }, []);

  return { guardians, isLoaded, replaceGuardians };
}
