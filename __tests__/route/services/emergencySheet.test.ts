import { LOADING_GUARDIAN, NO_GUARDIAN, toPrimaryGuardian } from "../../../src/emergency/lib/primaryGuardian";
import { EmergencyLabel } from "../../../src/route/enums/emergencySheet";
import { guardianActionOf } from "../../../src/route/services/emergencySheet";
import type { GuardianAction } from "../../../src/route/types/navigation";

const calledPhones: string[] = [];
let registerCalls: number = 0;

const callPhone = (phone: string): Promise<void> => {
  calledPhones.push(phone);
  return Promise.resolve();
};

const registerGuardian = (): void => {
  registerCalls += 1;
};

test("보호자를 읽는 동안에는 보호자 칸을 보이지 않고 눌러도 아무 일도 하지 않는다", () => {
  const action: GuardianAction = guardianActionOf(LOADING_GUARDIAN, callPhone, registerGuardian);

  action.onPress();

  expect(action.isVisible).toBe(false);
  expect(calledPhones).toEqual([]);
  expect(registerCalls).toBe(0);
});

test("보호자가 없으면 등록으로 안내한다", () => {
  const action: GuardianAction = guardianActionOf(NO_GUARDIAN, callPhone, registerGuardian);

  action.onPress();

  expect(action.isVisible).toBe(true);
  expect(action.title).toBe(EmergencyLabel.REGISTER_GUARDIAN);
  expect(registerCalls).toBe(1);
});

test("보호자가 있으면 그 번호로 전화한다", () => {
  const action: GuardianAction = guardianActionOf(
    toPrimaryGuardian([{ id: 1, name: "엄마", phone: "010-1234-5678" }]), callPhone, registerGuardian,
  );

  action.onPress();

  expect(action.title).toBe(EmergencyLabel.CALL_GUARDIAN);
  expect(action.description).toBe("엄마");
  expect(calledPhones).toEqual(["010-1234-5678"]);
});
