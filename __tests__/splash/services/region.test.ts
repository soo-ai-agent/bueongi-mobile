import { RegionStatus } from "../../../src/splash/enums/startup";
import { isOutsideKorea } from "../../../src/splash/services/region";

jest.mock("../../../src/common/lib/userLocationManager", () => ({}));

describe("isOutsideKorea", () => {
  it.each([
    ["GPS가 한국이면 서버 국가와 상관없이 통과", RegionStatus.KOREA, "JP", false],
    ["GPS가 한국 밖이면 서버 국가와 상관없이 차단", RegionStatus.OUTSIDE_KOREA, "KR", true],
    ["GPS를 모르고 서버가 한국이라 하면 통과", RegionStatus.UNKNOWN, "KR", false],
    ["GPS를 모르고 서버가 다른 나라라 하면 차단", RegionStatus.UNKNOWN, "JP", true],
    ["둘 다 모르면 통과", RegionStatus.UNKNOWN, "", false],
    ["GPS 확인 중에는 아직 막지 않음", RegionStatus.CHECKING, "JP", false],
  ])("%s", (_name: string, region: RegionStatus, serverCountryCode: string, expected: boolean) => {
    expect(isOutsideKorea(region, serverCountryCode)).toBe(expected);
  });
});
