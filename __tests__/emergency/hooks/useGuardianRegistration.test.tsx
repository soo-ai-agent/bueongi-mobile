import { act, create } from "react-test-renderer";
import {
  useGuardianRegistration, type GuardianRegistration
} from "../../../src/emergency/hooks/useGuardianRegistration";
import { registerGuardianWithNotice } from "../../../src/emergency/services/guardianRegistration";

jest.mock("../../../src/emergency/services/guardianRegistration", () => ({ registerGuardianWithNotice: jest.fn() }));

let registration: GuardianRegistration;

function Probe(): null {
  registration = useGuardianRegistration(() => {});
  return null;
}

test("등록이 끝나기 전에 다시 눌러도 한 번만 등록하고, 끝난 뒤에는 다시 등록할 수 있다", async () => {
  let finishRegistering: () => void = () => {};
  jest.mocked(registerGuardianWithNotice).mockImplementation(
    () => new Promise<void>((resolve) => {
      finishRegistering = resolve;
    }),
  );
  act(() => {
    create(<Probe />);
  });

  const first: Promise<void> = registration.registerGuardian("엄마", "010-1234-5678");
  await registration.registerGuardian("엄마", "010-1234-5678");
  expect(registerGuardianWithNotice).toHaveBeenCalledTimes(1);

  finishRegistering();
  await first;
  void registration.registerGuardian("엄마", "010-1234-5678");
  expect(registerGuardianWithNotice).toHaveBeenCalledTimes(2);
});
