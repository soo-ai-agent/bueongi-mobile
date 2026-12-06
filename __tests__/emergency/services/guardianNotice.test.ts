import { notify } from "../../../src/common/lib/notify";
import { notifyGuardianListUnreadableOnce } from "../../../src/emergency/services/guardianNotice";

jest.mock("../../../src/common/lib/notify", () => ({ notify: { info: jest.fn() } }));

test("목록을 읽지 못했다는 안내는 앱 실행 중 한 번만 띄운다", () => {
  notifyGuardianListUnreadableOnce();
  notifyGuardianListUnreadableOnce();

  expect(notify.info).toHaveBeenCalledTimes(1);
});
