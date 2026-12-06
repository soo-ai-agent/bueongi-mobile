import { GuardianValidationMessages } from "../../../src/emergency/enums/emergency";
import { validateGuardianInput } from "../../../src/emergency/lib/guardianValidation";

describe("validateGuardianInput", () => {
  it("+82 로 시작하는 휴대폰 번호를 받는다", () => {
    expect(validateGuardianInput("엄마", "+82 10-1234-5678")).toEqual({
      isValid: true, name: "엄마", phone: "+82 10-1234-5678"
    });
  });

  it("자릿수가 모자란 번호는 거부한다", () => {
    expect(validateGuardianInput("엄마", "010-12")).toEqual({
      isValid: false, error: GuardianValidationMessages.PHONE_INVALID
    });
  });
});
