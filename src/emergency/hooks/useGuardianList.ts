import { useEffect, useState } from "react";
import { loadGuardians } from "../api/guardianStorage";
import type { Guardian } from "../types/emergency";

export function useGuardianList() {
  const [guardians, setGuardians] = useState<Guardian[]>([]);

  useEffect(() => {
    let isActive = true;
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
