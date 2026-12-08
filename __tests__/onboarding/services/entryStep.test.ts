import { EntryStep } from "../../../src/onboarding/enums/entryStep";
import { getEntryStep } from "../../../src/onboarding/services/entryStep";

describe("홈에 들어가기 전 단계", () => {
  it("위치 권한, 동의, 광고 추적 안내 순서로 거친다", () => {
    expect(getEntryStep({ isAskingLocation: true, needsConsent: true, needsAdTracking: true }))
      .toBe(EntryStep.LOCATION_PERMISSION);
    expect(getEntryStep({ isAskingLocation: false, needsConsent: true, needsAdTracking: true }))
      .toBe(EntryStep.CONSENT);
    expect(getEntryStep({ isAskingLocation: false, needsConsent: false, needsAdTracking: true }))
      .toBe(EntryStep.AD_TRACKING);
  });

  it("남은 단계가 없으면 본 화면으로 간다", () => {
    expect(getEntryStep({ isAskingLocation: false, needsConsent: false, needsAdTracking: false })).toBe(EntryStep.MAIN);
  });
});
