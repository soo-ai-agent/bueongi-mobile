import { ShareLinkStatus, ShareStatus } from "../../../src/share/enums/share";
import { judgeShareStatus, shareUrlOf } from "../../../src/share/lib/shareStatus";
import type { ShareLinkState } from "../../../src/share/types/share";

const ACTIVE: ShareLinkState = {
  status: ShareLinkStatus.ACTIVE,
  share: { token: "t", ownerSecret: "s", shareUrl: "https://x/share/t", expiresAt: "" }
};
const PREPARING: ShareLinkState = { status: ShareLinkStatus.PREPARING };

describe("공유 상태 판정", () => {
  it("링크를 만드는 중이면 정상이 아니라 준비 중이다", () => {
    expect(judgeShareStatus(PREPARING, false)).toBe(ShareStatus.PREPARING);
  });

  it("링크가 없으면 전송 지연이 남아 있어도 지연이 아니라 준비 중이다", () => {
    expect(judgeShareStatus(PREPARING, true)).toBe(ShareStatus.PREPARING);
  });

  it("링크가 있고 전송이 잘 되면 정상이다", () => {
    expect(judgeShareStatus(ACTIVE, false)).toBe(ShareStatus.OK);
  });

  it("링크가 있는데 전송이 밀리면 지연이다", () => {
    expect(judgeShareStatus(ACTIVE, true)).toBe(ShareStatus.DELAYED);
  });

  it("만료와 실패는 전송 지연보다 먼저 알린다", () => {
    expect(judgeShareStatus({ status: ShareLinkStatus.EXPIRED }, true)).toBe(ShareStatus.EXPIRED);
    expect(judgeShareStatus({ status: ShareLinkStatus.FAILED }, true)).toBe(ShareStatus.FAILED);
  });
});

describe("공유 주소", () => {
  it("링크가 살아 있을 때만 주소를 내준다", () => {
    expect(shareUrlOf(ACTIVE)).toBe("https://x/share/t");
  });

  it("준비 중, 만료, 실패면 빈 주소다", () => {
    expect(shareUrlOf(PREPARING)).toBe("");
    expect(shareUrlOf({ status: ShareLinkStatus.EXPIRED })).toBe("");
    expect(shareUrlOf({ status: ShareLinkStatus.FAILED })).toBe("");
  });
});
