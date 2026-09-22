
export interface ConfirmDialogOptions {
  icon: string;
  title: string;
  body: string;
  confirmText: string;
  cancelText: string;
  destructive: boolean;
}

export interface ConfirmDialogRequest {
  options: ConfirmDialogOptions;
  resolve: (confirmed: boolean) => void;
}

let host: ((request: ConfirmDialogRequest) => void) | undefined;

export function registerConfirmDialogHost(
  handler: (request: ConfirmDialogRequest) => void,
): () => void {
  host = handler;
  return () => {
    host = undefined;
  };
}

export function showConfirm(options: ConfirmDialogOptions): Promise<boolean> {
  if (!host) {
    return Promise.resolve(false);
  }
  const active = host;
  return new Promise((resolve) => {
    active({ options, resolve });
  });
}
