import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { LocationPermissionLabel } from "../../../src/onboarding/enums/locationPermission";
import { LocationPermissionScreen } from "../../../src/onboarding/screens/LocationPermissionScreen";

let mockPermissionCheck: Promise<{ canAskAgain: boolean }> = Promise.resolve({ canAskAgain: true });

jest.mock("expo-location", () => ({
  getForegroundPermissionsAsync: () => mockPermissionCheck,
}));
jest.mock("../../../src/common/lib/userLocationManager", () => ({
  hasLocationPermission: () => Promise.resolve(false),
}));

async function renderAllowButton(): Promise<ReactTestInstance> {
  let renderer: ReactTestRenderer | undefined;
  await act(async () => {
    renderer = create(<LocationPermissionScreen onDone={() => undefined} />);
  });
  if (renderer === undefined) {
    throw new Error("LocationPermissionScreen 이 렌더링되지 않았다");
  }
  const allowButton: ReactTestInstance = renderer.root.findByProps({ label: LocationPermissionLabel.ALLOW });
  return allowButton.findAllByProps({ accessibilityRole: "button" })[0];
}

describe("위치 권한 화면의 허용 버튼", () => {
  it("다시 물을 수 있는지 확인하는 동안에는 누를 수 없다", async () => {
    mockPermissionCheck = new Promise<{ canAskAgain: boolean }>(() => undefined);

    const allowButton: ReactTestInstance = await renderAllowButton();

    expect(allowButton.props.disabled).toBe(true);
  });

  it("확인이 끝나 물을 수 있으면 누를 수 있다", async () => {
    mockPermissionCheck = Promise.resolve({ canAskAgain: true });

    const allowButton: ReactTestInstance = await renderAllowButton();

    expect(allowButton.props.disabled).toBe(false);
  });
});
