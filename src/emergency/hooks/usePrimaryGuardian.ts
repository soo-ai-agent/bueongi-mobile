import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadGuardians } from "../api/guardianStorage";
import { GuardianLoadStatus } from "../enums/emergency";
import { NO_GUARDIAN, toPrimaryGuardian } from "../lib/primaryGuardian";
import type { PrimaryGuardian } from "../types/emergency";

export function usePrimaryGuardian(): PrimaryGuardian {
  const [primaryGuardian, setPrimaryGuardian] = useState<PrimaryGuardian>(NO_GUARDIAN);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadGuardians().then((loaded) => {
        if (isActive && loaded.status === GuardianLoadStatus.LOADED) {
          setPrimaryGuardian(toPrimaryGuardian(loaded.guardians));
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return primaryGuardian;
}
