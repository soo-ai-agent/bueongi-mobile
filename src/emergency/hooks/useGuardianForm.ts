import { useState } from "react";

export interface GuardianForm {
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
}

export function useGuardianForm(): GuardianForm {
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  const changeGuardianName = (value: string): void => {
    setGuardianName(value);
  };

  const changeGuardianPhone = (value: string): void => {
    setGuardianPhone(value);
  };

  return { guardianName, guardianPhone, changeGuardianName, changeGuardianPhone };
}
