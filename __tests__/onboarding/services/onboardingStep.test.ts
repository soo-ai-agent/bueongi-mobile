import { INTRODUCTION_SLIDES } from "../../../src/onboarding/lib/onboardingSlides";
import { getOnboardingStep, getStepProgressLabel } from "../../../src/onboarding/services/onboardingStep";

describe("온보딩 단계", () => {
  it("첫 단계는 뒤로 갈 수 없고 마지막이 아니다", () => {
    expect(getOnboardingStep(0)).toMatchObject({ isLastStep: false, canGoBack: false, slide: INTRODUCTION_SLIDES[0] });
  });

  it("둘째 단계부터는 뒤로 갈 수 있다", () => {
    expect(getOnboardingStep(1)).toMatchObject({ isLastStep: false, canGoBack: true, slide: INTRODUCTION_SLIDES[1] });
  });

  it("마지막 소개가 마지막 단계다", () => {
    expect(getOnboardingStep(INTRODUCTION_SLIDES.length - 1)).toMatchObject({
      isLastStep: true, canGoBack: true, totalSteps: INTRODUCTION_SLIDES.length
    });
  });

  it("몇 장 중 몇 장인지 읽어 준다", () => {
    expect(getStepProgressLabel(0, 3)).toBe("3장 중 1장");
  });
});
