import { pickAdUnitId } from "../../../../src/common/lib/ads/adUnit";

const TEST_ID: string = "ca-app-pub-3940256099942544/6300978111";
const REAL_ID: string = "ca-app-pub-3637764302304393/3950671065";

const IS_DEV_BUILD_BEFORE_TESTS: boolean = __DEV__;

function setDevBuild(isDevBuild: boolean): void {
  Object.defineProperty(globalThis, "__DEV__", { value: isDevBuild });
}

describe("pickAdUnitId (광고 단위 결정)", () => {
  afterEach(() => {
    setDevBuild(IS_DEV_BUILD_BEFORE_TESTS);
  });

  it("개발 빌드에서는 실 단위가 있어도 테스트 단위를 쓴다 — 내 광고를 내가 누르면 무효 트래픽이다", () => {
    setDevBuild(true);

    expect(pickAdUnitId(REAL_ID, TEST_ID)).toBe(TEST_ID);
  });

  it("배포 빌드에서는 설정된 실 단위를 쓴다", () => {
    setDevBuild(false);

    expect(pickAdUnitId(REAL_ID, TEST_ID)).toBe(REAL_ID);
  });

  it("배포 빌드에서 단위가 비면 빈 값 — 테스트 광고가 사용자에게 나가지 않는다", () => {
    setDevBuild(false);

    expect(pickAdUnitId("", TEST_ID)).toBe("");
    expect(pickAdUnitId("   ", TEST_ID)).toBe("");
  });
});
