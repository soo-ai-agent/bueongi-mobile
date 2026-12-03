import { GpsRegion } from "../../../src/splash/enums/startup";
import { isAbroad } from "../../../src/splash/services/region";

jest.mock("../../../src/common/lib/userLocationManager", () => ({}));

describe("isAbroad", () => {
  it.each([
    ["GPS가 한국이면 IP 국가와 상관없이 통과", GpsRegion.KOREA, "JP", false],
    ["GPS가 해외면 IP 국가와 상관없이 차단", GpsRegion.ABROAD, "KR", true],
    ["GPS를 모르고 IP가 한국이면 통과", GpsRegion.UNKNOWN, "KR", false],
    ["GPS를 모르고 IP가 해외면 차단", GpsRegion.UNKNOWN, "JP", true],
    ["GPS도 IP도 모르면 통과", GpsRegion.UNKNOWN, "", false],
    ["GPS 확인 중에는 막지 않음", GpsRegion.CHECKING, "JP", false],
  ])("%s", (_name: string, gpsRegion: GpsRegion, ipCountryCode: string, expected: boolean) => {
    expect(isAbroad(gpsRegion, ipCountryCode)).toBe(expected);
  });
});
