import { useRef } from "react";
import type { RefObject } from "react";
import { registerGuardianWithNotice } from "../services/guardianRegistration";
import type { Guardian } from "../types/emergency";

export interface GuardianRegistration {
  registerGuardian: (name: string, phone: string) => Promise<void>;
}

export function useGuardianRegistration(onRegistered: (guardians: Guardian[]) => void): GuardianRegistration {
  const isSubmittingRef: RefObject<boolean> = useRef<boolean>(false);

  const registerGuardian = async (name: string, phone: string): Promise<void> => {
    if (isSubmittingRef.current) {
      return;
    }
    isSubmittingRef.current = true;
    try {
      await registerGuardianWithNotice(name, phone, onRegistered);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return { registerGuardian };
}
