import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadContacts } from "../api/contactStorage";
import type { EmergencyContact } from "../types/emergency";

// 등록된 연락처가 없으면 undefined 다. 화면에 돌아올 때마다 다시 읽는다.
export function usePrimaryContact(): EmergencyContact | undefined {
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact>();

  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void loadContacts().then((contacts) => {
        if (active) {
          setPrimaryContact(contacts[0]);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  return primaryContact;
}
