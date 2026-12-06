import { isVersionBefore } from "../../../src/splash/lib/appVersion";

describe("isVersionBefore", () => {
  it("앞 마디가 낮으면 낮은 버전이다", () => {
    expect(isVersionBefore("1.2.9", "2.0.0")).toBe(true);
  });

  it("같은 버전은 낮은 버전이 아니다", () => {
    expect(isVersionBefore("1.2.3", "1.2.3")).toBe(false);
  });

  it("더 높은 버전은 낮은 버전이 아니다", () => {
    expect(isVersionBefore("1.4.0", "1.3.9")).toBe(false);
  });

  it("마디 수가 달라도 빠진 마디는 0으로 본다", () => {
    expect(isVersionBefore("1.2", "1.2.1")).toBe(true);
  });

  it("기준이 빈 값이면 판정하지 않는다", () => {
    expect(isVersionBefore("1.0.0", "")).toBe(false);
  });

  it("숫자가 아닌 버전은 판정하지 않는다", () => {
    expect(isVersionBefore("beta", "2.0.0")).toBe(false);
    expect(isVersionBefore("1.x.0", "2.0.0")).toBe(false);
  });

  it("접미사가 붙으면 앞의 숫자 부분으로 판정한다", () => {
    expect(isVersionBefore("1.0.0-beta", "2.0.0")).toBe(true);
    expect(isVersionBefore("1.2.0+3", "1.2.1")).toBe(true);
    expect(isVersionBefore("2.0.0-beta", "1.9.0+7")).toBe(false);
  });
});
