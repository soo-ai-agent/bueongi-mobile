import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadGuardians } from "../api/guardianStorage";
import { NO_GUARDIAN, toPrimaryGuardian } from "../lib/primaryGuardian";

export function usePrimaryGuardian() {
  const [primaryGuardian, setPrimaryGuardian] = useState(NO_GUARDIAN);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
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
