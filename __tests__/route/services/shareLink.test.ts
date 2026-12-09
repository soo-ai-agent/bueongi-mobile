import { Share } from "react-native";
import { notify } from "../../../src/common/lib/notify";
import { ShareResultMessages, ShareStatus } from "../../../src/share/enums/share";
import { NavigationLabel, ShareNoticeTone } from "../../../src/route/enums/navigation";
import { sendShareLink, getShareNotice } from "../../../src/route/services/shareLink";

beforeEach(() => {
  jest.restoreAllMocks();
});

describe("공유 링크 보내기", () => {
  it("링크가 아직 없으면 준비 중이라고 알리고 공유 창을 열지 않는다", async () => {
    const share: jest.SpyInstance = jest.spyOn(Share, "share");
    const preparing: jest.SpyInstance = jest.spyOn(notify, "sharePreparing").mockImplementation(() => {});

    const hasSent: boolean = await sendShareLink("");

    expect(preparing).toHaveBeenCalledWith(ShareResultMessages.LINK_PREPARING);
    expect(share).not.toHaveBeenCalled();
    expect(hasSent).toBe(false);
  });

  it("공유 창이 실패하면 알리고 보내지 못했다고 돌려준다", async () => {
    jest.spyOn(Share, "share").mockRejectedValue(new Error("share failed"));
    const failed: jest.SpyInstance = jest.spyOn(notify, "shareFailed").mockImplementation(() => {});

    const hasSent: boolean = await sendShareLink("https://example.com/s/1");

    expect(failed).toHaveBeenCalledWith(ShareResultMessages.SHEET_FAILED);
    expect(hasSent).toBe(false);
  });

  it("공유 창을 열었으면 보냈다고 돌려준다", async () => {
    jest.spyOn(Share, "share").mockResolvedValue({ action: Share.sharedAction });

    expect(await sendShareLink("https://example.com/s/1")).toBe(true);
  });
});

describe("안내 화면 아래 공유 상태 문구", () => {
  it("공유가 살아 있지 않으면 아직 보내지 않았다고 알린다", () => {
    expect(getShareNotice(ShareStatus.PREPARING, false, false).text).toBe(NavigationLabel.NOT_SHARED);
    expect(getShareNotice(ShareStatus.FAILED, true, true).tone).toBe(ShareNoticeTone.NOT_SHARED);
    expect(getShareNotice(ShareStatus.TIME_OVER, true, false).shareLabel).toBe(NavigationLabel.SHARE);
  });

  it("공유 중이어도 링크를 보내기 전에는 아직 보내지 않았다고 알린다", () => {
    expect(getShareNotice(ShareStatus.OK, false, false).text).toBe(NavigationLabel.NOT_SHARED);
  });

  it("링크를 보냈으면 볼 수 있다고 알리고, 보호자가 보고 있으면 보고 있다고 알린다", () => {
    expect(getShareNotice(ShareStatus.OK, true, false).text).toBe(NavigationLabel.SHARED);
    expect(getShareNotice(ShareStatus.DELAYED, false, true).text).toBe(NavigationLabel.WATCHED);
    expect(getShareNotice(ShareStatus.OK, true, true).shareLabel).toBe(NavigationLabel.SHARE_AGAIN);
  });
});
