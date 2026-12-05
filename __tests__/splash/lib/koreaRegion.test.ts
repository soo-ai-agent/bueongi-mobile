import { isInKorea } from "../../../src/splash/lib/koreaRegion";
import type { LatLng } from "../../../src/common/types/types";

describe("isInKorea", () => {
  it.each([
    ["서울", { lat: 37.5665, lng: 126.978 }, true],
    ["제주", { lat: 33.4996, lng: 126.5312 }, true],
    ["독도", { lat: 37.2412, lng: 131.8648 }, true],
    ["도쿄", { lat: 35.6762, lng: 139.6503 }, false],
    ["베이징", { lat: 39.9042, lng: 116.4074 }, false],
    ["평양", { lat: 39.0392, lng: 125.7625 }, false],
  ])("%s", (_name: string, point: LatLng, expected: boolean) => {
    expect(isInKorea(point)).toBe(expected);
  });
});
