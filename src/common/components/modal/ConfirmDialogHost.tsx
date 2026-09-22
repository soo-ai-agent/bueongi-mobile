import { useEffect, useState } from "react";
import { registerConfirmDialogHost, type ConfirmDialogRequest } from "../../lib/confirmDialog";
import { ConfirmModal } from "./ConfirmModal";

export function ConfirmDialogHost() {
  const [request, setRequest] = useState<ConfirmDialogRequest | undefined>(undefined);

  useEffect(() => registerConfirmDialogHost(setRequest), []);

  const settle = (confirmed: boolean): void => {
    if (request) {
      request.resolve(confirmed);
    }
    setRequest(undefined);
  };

  if (!request) {
    return null;
  }
  return (
    <ConfirmModal
      open
      options={request.options}
      onCancel={() => settle(false)}
      onConfirm={() => settle(true)}
    />
  );
}
