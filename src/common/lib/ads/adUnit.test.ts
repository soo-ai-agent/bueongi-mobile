import { resolveAdUnitId } from "./adUnit";

const TEST_ID = "ca-app-pub-3940256099942544/6300978111";
const REAL_ID = "ca-app-pub-3637764302304393/3950671065";

describe("resolveAdUnitId (광고 단위 결정)", () => {
  it("설정된 실 단위가 있으면 그대로 쓴다", () => {
    expect(resolveAdUnitId(REAL_ID, TEST_ID)).toBe(REAL_ID);
  });

  it("공백만 있는 설정은 미설정으로 본다", () => {
    expect(resolveAdUnitId("   ", TEST_ID)).toBe(__DEV__ ? TEST_ID : "");
  });

  it("미설정이면 개발 빌드에서만 테스트 단위로 떨어진다", () => {
    // 배포 빌드에서 테스트 광고가 노출되면 안 되므로, 그때는 빈 값 → 호출부가 지면을 그리지 않는다.
    expect(resolveAdUnitId("", TEST_ID)).toBe(__DEV__ ? TEST_ID : "");
  });
});
