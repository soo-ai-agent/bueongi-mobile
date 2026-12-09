import { Linking } from "react-native";
import { notify } from "../../../src/common/lib/notify";
import { UpdateMessages } from "../../../src/splash/enums/startup";
import { getStoreUrl } from "../../../src/splash/lib/storeUrl";
import { openStore, askUpdate } from "../../../src/splash/services/openStore";

jest.mock("../../../src/splash/lib/storeUrl", () => ({ getStoreUrl: jest.fn() }));

const waitForever: Promise<void> = new Promise<void>(() => {});

describe("스토어 주소가 없을 때", () => {
  beforeEach(() => {
    jest.mocked(getStoreUrl).mockReturnValue("");
    jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    jest.spyOn(notify, "information").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("openStore 는 열기를 시도하지 않고 안내만 한다", async () => {
    await openStore();

    expect(Linking.openURL).not.toHaveBeenCalled();
    expect(notify.information).toHaveBeenCalledWith(UpdateMessages.STORE_OPEN_FAILED);
  });

  it("필수 업데이트는 검색 안내 알림만 띄우고 실패 안내를 겹치지 않는다", async () => {
    const requireNotice: jest.SpyInstance = jest.spyOn(notify, "require");
    requireNotice.mockResolvedValueOnce(undefined).mockReturnValue(waitForever);

    await askUpdate();

    expect(requireNotice).toHaveBeenCalledWith(
      UpdateMessages.FORCE_TITLE, UpdateMessages.FORCE_BODY_WITHOUT_STORE, UpdateMessages.CONFIRM,
    );
    expect(Linking.openURL).not.toHaveBeenCalled();
    expect(notify.information).not.toHaveBeenCalled();
  });
});
