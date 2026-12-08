import { ShareBannerMessages, ShareStatus } from "../../../src/share/enums/share";
import { BannerTone, RouteBannerMessages } from "../../../src/route/enums/navigation";
import { getNavigationBanners } from "../../../src/route/services/navigationBanners";

describe("길 안내 배너", () => {
  it("문제가 없으면 배너가 없다", () => {
    expect(getNavigationBanners(ShareStatus.OK, false)).toEqual([]);
  });

  it("전송 지연 배너는 재탐색 실패 배너보다 뒤에 온다", () => {
    expect(getNavigationBanners(ShareStatus.DELAYED, true)).toEqual([
      { tone: BannerTone.DANGER, text: RouteBannerMessages.REROUTE_FAILED },
      { tone: BannerTone.WARNING, text: ShareBannerMessages.DELAYED },
    ]);
  });

  it("공유 실패 배너는 재탐색 실패 배너보다 앞에 온다", () => {
    expect(getNavigationBanners(ShareStatus.FAILED, true)).toEqual([
      { tone: BannerTone.DANGER, text: ShareBannerMessages.FAILED },
      { tone: BannerTone.DANGER, text: RouteBannerMessages.REROUTE_FAILED },
    ]);
  });
});
