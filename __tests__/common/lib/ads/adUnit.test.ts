import { resolveAdUnitId } from "../../../../src/common/lib/ads/adUnit";

const TEST_ID = "ca-app-pub-3940256099942544/6300978111";
const REAL_ID = "ca-app-pub-3637764302304393/3950671065";

describe("resolveAdUnitId (광고 단위 결정)", () => {
  it("개발 빌드에서는 실 단위가 있어도 테스트 단위를 쓴다", () => {
    // 내 광고를 내가 누르면 무효 트래픽이고, 개발 기기에는 실 광고 재고도 거의 없다.
    expect(resolveAdUnitId(REAL_ID, TEST_ID)).toBe(__DEV__ ? TEST_ID : REAL_ID);
  });

  it("배포 빌드에서는 설정된 실 단위를 쓴다", () => {
    const scope = globalThis as unknown as { __DEV__: boolean };
    const previous: boolean = scope.__DEV__;
    scope.__DEV__ = false;
    try {
      expect(resolveAdUnitId(REAL_ID, TEST_ID)).toBe(REAL_ID);
    } finally {
      scope.__DEV__ = previous;
    }
  });

  it("배포 빌드에서 단위가 비면 빈 값 — 테스트 광고가 사용자에게 나가지 않는다", () => {
    const scope = globalThis as unknown as { __DEV__: boolean };
    const previous: boolean = scope.__DEV__;
    scope.__DEV__ = false;
    try {
      expect(resolveAdUnitId("", TEST_ID)).toBe("");
      expect(resolveAdUnitId("   ", TEST_ID)).toBe("");
    } finally {
      scope.__DEV__ = previous;
    }
  });
});
