import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadGuardians } from "../api/guardianStorage";
import { GuardianLoadStatus } from "../enums/emergency";
import { NO_GUARDIAN, toPrimaryGuardian } from "../lib/primaryGuardian";
import type { PrimaryGuardian } from "../types/emergency";
import { notifyGuardianListUnreadable } from "../lib/guardianNotice";

export function usePrimaryGuardian(): PrimaryGuardian {
  const [primaryGuardian, setPrimaryGuardian] = useState<PrimaryGuardian>(NO_GUARDIAN);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadGuardians().then((loaded) => {
        if (!isActive) {
          return;
        }
        if (loaded.status === GuardianLoadStatus.UNREADABLE) {
          notifyGuardianListUnreadable();
          return;
        }
        setPrimaryGuardian(toPrimaryGuardian(loaded.guardians));
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return primaryGuardian;
}
