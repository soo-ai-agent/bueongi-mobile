import { useState } from "react";

export function useGuardianForm() {
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  return { guardianName, guardianPhone, changeGuardianName: setGuardianName, changeGuardianPhone: setGuardianPhone };
}
