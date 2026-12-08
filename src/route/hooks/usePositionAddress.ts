import { useState } from "react";

export interface PositionAddress {
  address: string;
  changeAddress: (address: string) => void;
}

/**
 * 지도에서 누른 위치의 주소를 갖고 있습니다.
 *
 * @returns 주소와 주소 변경 함수
 */
export function usePositionAddress(): PositionAddress {
  const [address, changeAddress] = useState<string>("");

  return { address, changeAddress };
}
