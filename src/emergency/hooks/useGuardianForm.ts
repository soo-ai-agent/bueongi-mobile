import { useState } from "react";

export interface GuardianForm {
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
}

/** 보호자 추가 폼의 입력값 하나만 책임진다 — 온보딩과 보호자 화면이 같이 쓴다. */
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
