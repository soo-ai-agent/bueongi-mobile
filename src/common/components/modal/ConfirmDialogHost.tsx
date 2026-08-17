import { useEffect, useState } from "react";
import { registerConfirmDialogHost, type ConfirmDialogRequest } from "../../lib/confirmDialog";
import { ConfirmModal } from "./ConfirmModal";

/**
 * showConfirm 요청을 실제 팝업으로 그리는 호스트 — 앱 루트에 하나만 둔다.
 * 모달 열림 상태는 이 컴포넌트 자신의 표현 상태다(밖으로 나가지 않는다).
 */
export function ConfirmDialogHost() {
  // 대기 중 요청이 없으면 팝업도 없다.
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
