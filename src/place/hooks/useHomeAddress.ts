import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { readHomeAddress } from "../api/placeStorage";
import { HomeAddressStatus } from "../enums/place";
import type { HomeAddress, StoredHomeAddress } from "../types/place";

const LOADING_HOME_ADDRESS: HomeAddress = { status: HomeAddressStatus.LOADING };

export function useHomeAddress(): HomeAddress {
  const [homeAddress, setHomeAddress] = useState<HomeAddress>(LOADING_HOME_ADDRESS);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void readHomeAddress().then((stored: StoredHomeAddress): void => {
        if (isActive) {
          setHomeAddress(stored);
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return homeAddress;
}
