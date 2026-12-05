import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadGuardians } from "../api/guardianStorage";
import { NO_GUARDIAN, toPrimaryGuardian } from "../lib/primaryGuardian";
import type { PrimaryGuardian } from "../types/emergency";

export function usePrimaryGuardian(): PrimaryGuardian {
  const [primaryGuardian, setPrimaryGuardian] = useState<PrimaryGuardian>(NO_GUARDIAN);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadGuardians().then((guardians) => {
        if (isActive) {
          setPrimaryGuardian(toPrimaryGuardian(guardians));
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return primaryGuardian;
}
