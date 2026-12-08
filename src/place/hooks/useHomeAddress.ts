import type { EffectCallback } from "react";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { readHomeAddress } from "../api/placeStorage";
import { HomeAddressStatus } from "../enums/place";
import type { HomeAddress, StoredHomeAddress } from "../types/place";

const LOADING_HOME_ADDRESS: HomeAddress = { status: HomeAddressStatus.LOADING };

/**
 * 화면이 보일 때마다 저장된 집 주소를 읽습니다.
 *
 * @returns 집 주소 상태
 */
export function useHomeAddress(): HomeAddress {
  const [homeAddress, setHomeAddress] = useState<HomeAddress>(LOADING_HOME_ADDRESS);

  const focusEffect: EffectCallback = useCallback(() => {
    let isActive: boolean = true;
    void readHomeAddress().then((stored: StoredHomeAddress): void => {
      if (isActive) {
        setHomeAddress(stored);
      }
    });
    return () => {
      isActive = false;
    };
  }, []);
  useFocusEffect(focusEffect);

  return homeAddress;
}
