import { useRef, useState } from "react";
import type { RefObject } from "react";
import { registerGuardianWithNotice } from "../services/guardianRegistration";
import type { Guardian } from "../types/emergency";

export interface GuardianRegistration {
  isRegistering: boolean;
  registerGuardian: () => Promise<void>;
}

export function useGuardianRegistration(
  name: string,
  phone: string,
  onRegistered: (guardians: Guardian[]) => void
): GuardianRegistration {
  const isSubmittingRef: RefObject<boolean> = useRef<boolean>(false);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);

  const registerGuardian = async (): Promise<void> => {
    if (isSubmittingRef.current) {
      return;
    }
    isSubmittingRef.current = true;
    setIsRegistering(true);
    try {
      await registerGuardianWithNotice(name, phone, onRegistered);
    } finally {
      isSubmittingRef.current = false;
      setIsRegistering(false);
    }
  };

  return { isRegistering, registerGuardian };
}
