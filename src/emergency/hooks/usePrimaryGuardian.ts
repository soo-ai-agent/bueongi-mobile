import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { GuardianLoadStatus } from "../enums/emergency";
import { NO_GUARDIAN, toPrimaryGuardian } from "../lib/primaryGuardian";
import { loadGuardiansUntilCancelled } from "../services/guardianLoad";
import { notifyGuardianListUnreadableOnce } from "../services/guardianNotice";
import type { GuardianLoad, PrimaryGuardian } from "../types/emergency";

export function usePrimaryGuardian(): PrimaryGuardian {
  const [primaryGuardian, setPrimaryGuardian] = useState<PrimaryGuardian>(NO_GUARDIAN);

  useFocusEffect(
    useCallback(() => {
      return loadGuardiansUntilCancelled((loaded: GuardianLoad): void => {
        switch (loaded.status) {
          case GuardianLoadStatus.UNREADABLE:
            notifyGuardianListUnreadableOnce();
            return;
          case GuardianLoadStatus.LOADED:
            setPrimaryGuardian(toPrimaryGuardian(loaded.guardians));
            return;
          default: {
            const unhandled: never = loaded;
            return unhandled;
          }
        }
      });
    }, []),
  );

  return primaryGuardian;
}
