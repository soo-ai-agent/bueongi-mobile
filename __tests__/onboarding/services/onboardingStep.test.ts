import { INTRO_SLIDES } from "../../../src/onboarding/lib/onboardingSlides";
import { onboardingStepOf } from "../../../src/onboarding/services/onboardingStep";

describe("온보딩 단계", () => {
  it("첫 단계는 소개이고 뒤로 갈 수 없다", () => {
    expect(onboardingStepOf(0)).toMatchObject({ isIntroStep: true, canGoBack: false, hasPoints: false });
    expect(onboardingStepOf(0).slide.shouldShowOwlImage).toBe(true);
  });

  it("안내 항목이 있는 소개 단계를 구분한다", () => {
    expect(onboardingStepOf(1)).toMatchObject({ isIntroStep: true, canGoBack: true, hasPoints: true });
  });

  it("소개가 끝나면 보호자 등록 단계다", () => {
    expect(onboardingStepOf(INTRO_SLIDES.length)).toMatchObject({
      isIntroStep: false, canGoBack: true, totalSteps: INTRO_SLIDES.length + 1
    });
  });
});
