import { isShareTimeOver } from "../../../src/share/lib/shareTimeOver";

describe("isShareTimeOver (저장된 공유의 만료 판정)", () => {
  const nowMilliseconds: number = Date.parse("2026-08-17T10:00:00Z");

  it("만료 시각이 지났으면 만료", () => {
    expect(isShareTimeOver({ endsAt: "2026-08-17T09:59:00Z" }, nowMilliseconds)).toBe(true);
  });

  it("아직이면 유효", () => {
    expect(isShareTimeOver({ endsAt: "2026-08-17T10:30:00Z" }, nowMilliseconds)).toBe(false);
  });

  it("만료 시각이 빈 값이면(구버전 저장분을 저장소가 빈 값으로 채운다) 만료로 보지 않는다", () => {
    expect(isShareTimeOver({ endsAt: "" }, nowMilliseconds)).toBe(false);
  });
});
