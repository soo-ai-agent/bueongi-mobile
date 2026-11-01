import { useEffect, useState } from "react";
import { loadGuardians } from "../api/guardianStorage";
import type { Guardian } from "../types/emergency";

export interface GuardianList {
  guardians: Guardian[];
  replaceGuardians: (guardians: Guardian[]) => void;
}

/** 보호자 목록 하나만 책임진다. 추가·삭제가 같은 화면에서 일어나 mount 1회만 읽는다. */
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
