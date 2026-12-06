import { useState } from "react";

export interface GuardianForm {
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
  clearGuardianForm: () => void;
}

export function useGuardianForm(): GuardianForm {
  const [guardianName, setGuardianName] = useState<string>("");
  const [guardianPhone, setGuardianPhone] = useState<string>("");

  const clearGuardianForm = (): void => {
    setGuardianName("");
    setGuardianPhone("");
  };

  return {
    guardianName, guardianPhone, changeGuardianName: setGuardianName, changeGuardianPhone: setGuardianPhone,
    clearGuardianForm
  };
}
