import { Alert, type AlertButton, type AlertOptions } from "react-native";
import { notify, type ConfirmOptions } from "../../../src/common/lib/notify";

const OPTIONS: ConfirmOptions = {
  title: "길 안내를 종료할까요?", body: "본문", confirmText: "종료", cancelText: "계속", isDestructive: true
};

let shownButtons: AlertButton[] = [];
let shownOptions: AlertOptions = {};

beforeEach(() => {
  jest.spyOn(Alert, "alert").mockImplementation((
    _title: string, _message: string | undefined, buttons: AlertButton[] | undefined, options: AlertOptions | undefined,
  ) => {
    shownButtons = buttons ?? [];
    shownOptions = options ?? {};
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("notify.confirm (네이티브 확인창)", () => {
  it("확인 버튼을 누르면 참으로 끝난다", async () => {
    const answer: Promise<boolean> = notify.confirm(OPTIONS);

    shownButtons.find((button: AlertButton) => button.text === OPTIONS.confirmText)?.onPress?.();

    await expect(answer).resolves.toBe(true);
  });

  it("취소 버튼이나 바깥을 눌러 닫으면 거짓으로 끝난다", async () => {
    const cancelled: Promise<boolean> = notify.confirm(OPTIONS);
    shownButtons.find((button: AlertButton) => button.text === OPTIONS.cancelText)?.onPress?.();

    const dismissed: Promise<boolean> = notify.confirm(OPTIONS);
    shownOptions.onDismiss?.();

    await expect(cancelled).resolves.toBe(false);
    await expect(dismissed).resolves.toBe(false);
  });
});
