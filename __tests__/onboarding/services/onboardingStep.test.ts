import { GUARDIAN_SLIDE, INTRO_SLIDES } from "../../../src/onboarding/lib/onboardingSlides";
import { onboardingStepOf } from "../../../src/onboarding/services/onboardingStep";

describe("온보딩 단계", () => {
  it("첫 단계는 소개이고 뒤로 갈 수 없다", () => {
    expect(onboardingStepOf(0)).toMatchObject({ isIntroStep: true, canGoBack: false, slide: INTRO_SLIDES[0] });
  });

  it("둘째 소개 단계부터는 뒤로 갈 수 있다", () => {
    expect(onboardingStepOf(1)).toMatchObject({ isIntroStep: true, canGoBack: true, slide: INTRO_SLIDES[1] });
  });

  it("소개가 끝나면 보호자 등록 단계다", () => {
    expect(onboardingStepOf(INTRO_SLIDES.length)).toMatchObject({
      isIntroStep: false, canGoBack: true, totalSteps: INTRO_SLIDES.length + 1, slide: GUARDIAN_SLIDE
    });
  });
});
