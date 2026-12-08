import { Platform } from "react-native";
import { getAdRequestOptions, setAdPersonalization } from "../../../src/common/lib/ads/adRequest";
import { checkAdPersonalization } from "../../../src/onboarding/services/adTracking";

let mockHasAgreedToAds: boolean = false;
let mockTrackingStatus: string = "denied";

jest.mock("../../../src/onboarding/api/consentStorage", () => ({
  hasAgreedToAds: () => Promise.resolve(mockHasAgreedToAds),
}));
jest.mock("expo-tracking-transparency", () => ({
  PermissionStatus: { UNDETERMINED: "undetermined", GRANTED: "granted", DENIED: "denied" },
  getTrackingPermissionsAsync: () => Promise.resolve({ status: mockTrackingStatus }),
  requestTrackingPermissionsAsync: () => Promise.resolve({ status: mockTrackingStatus }),
}));

function useOs(os: typeof Platform.OS): void {
  Object.defineProperty(Platform, "OS", { configurable: true, get: (): typeof Platform.OS => os });
}

describe("맞춤 광고 허용 판정", () => {
  beforeEach(() => {
    setAdPersonalization(false);
    mockHasAgreedToAds = false;
    mockTrackingStatus = "denied";
  });

  it("기본은 비개인화 광고만 요청한다", () => {
    expect(getAdRequestOptions()).toEqual({ requestNonPersonalizedAdsOnly: true });
  });

  it("안드로이드는 맞춤 광고에 동의했으면 맞춤 광고를 요청한다", async () => {
    useOs("android");
    mockHasAgreedToAds = true;

    await checkAdPersonalization();

    expect(getAdRequestOptions()).toEqual({ requestNonPersonalizedAdsOnly: false });
  });

  it("동의하지 않았으면 비개인화로 남는다", async () => {
    useOs("android");

    await checkAdPersonalization();

    expect(getAdRequestOptions()).toEqual({ requestNonPersonalizedAdsOnly: true });
  });

  it("iOS 는 동의했어도 추적을 허용하지 않았으면 비개인화로 남는다", async () => {
    useOs("ios");
    mockHasAgreedToAds = true;

    await checkAdPersonalization();
    expect(getAdRequestOptions()).toEqual({ requestNonPersonalizedAdsOnly: true });

    mockTrackingStatus = "granted";
    await checkAdPersonalization();
    expect(getAdRequestOptions()).toEqual({ requestNonPersonalizedAdsOnly: false });
  });
});
