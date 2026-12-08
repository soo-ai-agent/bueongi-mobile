import { GpsRegion } from "../../../src/splash/enums/startup";
import { isOutsideKorea } from "../../../src/splash/services/region";

jest.mock("../../../src/common/lib/locationMeasure", () => ({}));
jest.mock("../../../src/common/lib/location", () => ({}));

describe("isOutsideKorea", () => {
  it.each([
    ["GPS가 한국이면 IP 국가와 상관없이 통과", GpsRegion.KOREA, "JP", false],
    ["GPS가 해외면 IP 국가와 상관없이 차단", GpsRegion.OUTSIDE_KOREA, "KR", true],
    ["GPS를 모르고 IP가 한국이면 통과", GpsRegion.UNKNOWN, "KR", false],
    ["GPS를 모르고 IP가 해외면 차단", GpsRegion.UNKNOWN, "JP", true],
    ["GPS도 IP도 모르면 통과", GpsRegion.UNKNOWN, "", false],
    ["위치 권한이 없고 IP가 한국이면 통과", GpsRegion.NO_PERMISSION, "KR", false],
    ["위치 권한이 없고 IP가 해외면 차단", GpsRegion.NO_PERMISSION, "JP", true],
    ["GPS 확인 중에는 막지 않음", GpsRegion.CHECKING, "JP", false],
  ])("%s", (_name: string, gpsRegion: GpsRegion, ipCountryCode: string, expected: boolean) => {
    expect(isOutsideKorea(gpsRegion, ipCountryCode)).toBe(expected);
  });
});
