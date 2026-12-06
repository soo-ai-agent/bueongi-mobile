import { useCallback, useState } from "react";

export interface ConfirmOpen {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export function useConfirmOpen(): ConfirmOpen {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const open: () => void = useCallback((): void => setIsOpen(true), []);
  const close: () => void = useCallback((): void => setIsOpen(false), []);

  return { isOpen, open, close };
}
