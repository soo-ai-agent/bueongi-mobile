import { useEffect, useState } from "react";
import { loadGuardians } from "../api/guardianStorage";
import type { Guardian } from "../types/emergency";

export interface GuardianList {
  guardians: Guardian[];
  replaceGuardians: (guardians: Guardian[]) => void;
}

export function useGuardianList(): GuardianList {
  const [guardians, setGuardians] = useState<Guardian[]>([]);

  useEffect(() => {
    let isActive: boolean = true;
    void loadGuardians().then((loaded) => {
      if (isActive) {
        setGuardians(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, []);

  return { guardians, replaceGuardians: setGuardians };
}
