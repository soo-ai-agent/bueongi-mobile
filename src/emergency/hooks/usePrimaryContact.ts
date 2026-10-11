import { useEffect, useState } from "react";
import { loadContacts } from "../api/contactStorage";
import type { EmergencyContact } from "../types/emergency";

// 등록된 연락처가 없으면 undefined 다.
export function usePrimaryContact(): EmergencyContact | undefined {
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact>();

  useEffect(() => {
    let active: boolean = true;
    void loadContacts().then((contacts) => {
      if (active) {
        setPrimaryContact(contacts[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return primaryContact;
}
