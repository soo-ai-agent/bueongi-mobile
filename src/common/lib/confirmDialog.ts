/**
 * 앱 공통 확인 팝업의 명령형 창구 — OS 기본 Alert 대신 앱 디자인의 ConfirmModal 을 띄운다.
 * 훅 밖(서비스·비동기 흐름)에서도 부를 수 있게 모듈 브리지로 두고,
 * 실제 그리기는 App 루트의 ConfirmDialogHost 가 맡는다.
 */

export interface ConfirmDialogOptions {
  icon: string;
  title: string;
  // 제목만으로 충분한 팝업은 빈 문자열.
  body: string;
  confirmText: string;
  cancelText: string;
  // true 면 확인 버튼을 위험색으로 그린다(종료·삭제류).
  destructive: boolean;
}

export interface ConfirmDialogRequest {
  options: ConfirmDialogOptions;
  resolve: (confirmed: boolean) => void;
}

// 호스트 미장착 상태가 기본값이다(앱 루트가 마운트되며 채운다).
let host: ((request: ConfirmDialogRequest) => void) | undefined;

export function registerConfirmDialogHost(
  handler: (request: ConfirmDialogRequest) => void,
): () => void {
  host = handler;
  return () => {
    host = undefined;
  };
}

/** 확인 팝업을 띄우고 사용자의 선택을 돌려준다. 호스트가 없으면(비정상) 거부로 귀결시킨다. */
export function showConfirm(options: ConfirmDialogOptions): Promise<boolean> {
  if (!host) {
    return Promise.resolve(false);
  }
  const active = host;
  return new Promise((resolve) => {
    active({ options, resolve });
  });
}
