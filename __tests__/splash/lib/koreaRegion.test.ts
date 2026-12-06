import { isInKorea } from "../../../src/splash/lib/koreaRegion";
import type { LatLng } from "../../../src/common/types/types";

describe("isInKorea", () => {
  it.each([
    ["서울", { lat: 37.5665, lng: 126.978 }, true],
    ["제주", { lat: 33.4996, lng: 126.5312 }, true],
    ["독도", { lat: 37.2412, lng: 131.8648 }, true],
    ["부산", { lat: 35.1796, lng: 129.0756 }, true],
    ["거제", { lat: 34.8806, lng: 128.6211 }, true],
    ["울릉도", { lat: 37.4844, lng: 130.9057 }, true],
    ["후쿠오카", { lat: 33.5902, lng: 130.4017 }, false],
    ["쓰시마", { lat: 34.2028, lng: 129.2877 }, false],
    ["쓰시마 북단", { lat: 34.7167, lng: 129.45 }, false],
    ["도쿄", { lat: 35.6762, lng: 139.6503 }, false],
    ["베이징", { lat: 39.9042, lng: 116.4074 }, false],
    ["평양", { lat: 39.0392, lng: 125.7625 }, false],
  ])("%s", (_name: string, point: LatLng, expected: boolean) => {
    expect(isInKorea(point)).toBe(expected);
  });
});
