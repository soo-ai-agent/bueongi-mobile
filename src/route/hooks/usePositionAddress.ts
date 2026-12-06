import { useState } from "react";

export interface PositionAddress {
  address: string;
  changeAddress: (address: string) => void;
}

export function usePositionAddress(): PositionAddress {
  const [address, changeAddress] = useState<string>("");

  return { address, changeAddress };
}
