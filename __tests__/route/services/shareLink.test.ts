import { Share } from "react-native";
import { notify } from "../../../src/common/lib/notify";
import { ShareResultMessages } from "../../../src/share/enums/share";
import { shareLinkOrNotify } from "../../../src/route/services/shareLink";

const confirmBackgroundSharing: jest.Mock<Promise<void>, []> = jest.fn(async (): Promise<void> => {});

beforeEach(() => {
  jest.restoreAllMocks();
  confirmBackgroundSharing.mockClear();
});

describe("공유 링크 보내기", () => {
  it("링크가 아직 없으면 준비 중이라고 알리고 공유 창을 열지 않는다", async () => {
    const share: jest.SpyInstance = jest.spyOn(Share, "share");
    const preparing: jest.SpyInstance = jest.spyOn(notify, "sharePreparing").mockImplementation(() => {});

    await shareLinkOrNotify("", confirmBackgroundSharing);

    expect(preparing).toHaveBeenCalledWith(ShareResultMessages.LINK_PREPARING);
    expect(share).not.toHaveBeenCalled();
    expect(confirmBackgroundSharing).not.toHaveBeenCalled();
  });

  it("공유 창이 실패하면 알리고 백그라운드 공유는 묻지 않는다", async () => {
    jest.spyOn(Share, "share").mockRejectedValue(new Error("share failed"));
    const failed: jest.SpyInstance = jest.spyOn(notify, "shareFailed").mockImplementation(() => {});

    await shareLinkOrNotify("https://example.com/s/1", confirmBackgroundSharing);

    expect(failed).toHaveBeenCalledWith(ShareResultMessages.SHEET_FAILED);
    expect(confirmBackgroundSharing).not.toHaveBeenCalled();
  });

  it("공유 창을 연 뒤에 백그라운드 공유를 묻는다", async () => {
    jest.spyOn(Share, "share").mockResolvedValue({ action: Share.sharedAction });

    await shareLinkOrNotify("https://example.com/s/1", confirmBackgroundSharing);

    expect(confirmBackgroundSharing).toHaveBeenCalledTimes(1);
  });
});
