import { act, create } from "react-test-renderer";
import { useOnboarding, type Onboarding } from "../../../src/onboarding/hooks/useOnboarding";

let mockFinishRegistration: () => void = () => undefined;
const mockRegisterGuardian: jest.Mock<Promise<void>, [string, string]> = jest.fn();

jest.mock("../../../src/emergency/hooks/useGuardianRegistration", () => ({
  useGuardianRegistration: () => ({ registerGuardian: mockRegisterGuardian }),
}));

let onboarding: Onboarding;

function Host(): null {
  onboarding = useOnboarding(() => undefined);
  return null;
}

beforeEach(() => {
  mockRegisterGuardian.mockReset();
  mockRegisterGuardian.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        mockFinishRegistration = resolve;
      }),
  );
  act(() => {
    create(<Host />);
  });
});

describe("온보딩 보호자 등록", () => {
  it("등록이 끝나기 전에 다시 눌러도 한 번만 등록한다", async () => {
    let firstSubmit: Promise<void> = Promise.resolve();
    act(() => {
      firstSubmit = onboarding.registerGuardian();
      void onboarding.registerGuardian();
    });

    expect(mockRegisterGuardian).toHaveBeenCalledTimes(1);

    await act(async () => {
      mockFinishRegistration();
      await firstSubmit;
    });
  });

  it("등록이 끝난 뒤에는 다시 등록할 수 있다", async () => {
    let firstSubmit: Promise<void> = Promise.resolve();
    act(() => {
      firstSubmit = onboarding.registerGuardian();
    });
    await act(async () => {
      mockFinishRegistration();
      await firstSubmit;
    });

    act(() => {
      void onboarding.registerGuardian();
    });

    expect(mockRegisterGuardian).toHaveBeenCalledTimes(2);
  });
});
