import { useEffect, useState } from "react";
import { loadGuardians } from "../api/guardianStorage";
import { GuardianLoadStatus } from "../enums/emergency";
import type { Guardian } from "../types/emergency";
import { notifyGuardianListUnreadable } from "../lib/guardianNotice";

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
        notifyGuardianListUnreadable();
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
