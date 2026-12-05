import { isShareExpired } from "../../../src/share/lib/shareExpiry";

describe("isShareExpired (저장된 공유의 만료 판정)", () => {
  const nowMs: number = Date.parse("2026-08-17T10:00:00Z");

  it("만료 시각이 지났으면 만료", () => {
    expect(isShareExpired({ expiresAt: "2026-08-17T09:59:00Z" }, nowMs)).toBe(true);
  });

  it("아직이면 유효", () => {
    expect(isShareExpired({ expiresAt: "2026-08-17T10:30:00Z" }, nowMs)).toBe(false);
  });

  it("만료 시각이 빈 값이면(구버전 저장분을 저장소가 빈 값으로 채운다) 만료로 보지 않는다", () => {
    expect(isShareExpired({ expiresAt: "" }, nowMs)).toBe(false);
  });
});
