import { useCallback, useState } from "react";

export interface ConfirmOpen {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

/**
 * 확인 창이나 시트의 열림 상태를 갖고 있습니다.
 *
 * @returns 열림 여부와 열기, 닫기 함수
 */
export function useConfirmOpen(): ConfirmOpen {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const open: () => void = useCallback((): void => setIsOpen(true), []);
  const close: () => void = useCallback((): void => setIsOpen(false), []);

  return { isOpen, open, close };
}
