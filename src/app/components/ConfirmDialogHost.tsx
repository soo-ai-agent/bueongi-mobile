import { useEffect, useState } from "react";
import { registerConfirmDialogHost, type ConfirmDialogRequest } from "../../common/lib/confirmDialog";
import { ConfirmModal } from "./ConfirmModal";

export function ConfirmDialogHost() {
  const [request, setRequest] = useState<ConfirmDialogRequest | undefined>(undefined);

  useEffect(() => registerConfirmDialogHost(setRequest), []);

  if (!request) {
    return null;
  }
  const settle = (confirmed: boolean): void => {
    request.resolve(confirmed);
    setRequest(undefined);
  };
  return <ConfirmModal options={request.options} onCancel={() => settle(false)} onConfirm={() => settle(true)} />;
}
