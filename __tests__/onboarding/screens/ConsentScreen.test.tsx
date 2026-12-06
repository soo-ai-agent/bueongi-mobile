import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { ConsentLabel } from "../../../src/onboarding/enums/consent";
import { ConsentScreen } from "../../../src/onboarding/screens/ConsentScreen";

function renderConsent(onAgree: () => void): ReactTestRenderer {
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = create(
      <ConsentScreen canGoBack={false} onBack={() => undefined} onAgree={onAgree} onViewTerms={() => undefined} />,
    );
  });
  if (renderer === undefined) {
    throw new Error("ConsentScreen 이 렌더링되지 않았다");
  }
  return renderer;
}

function agreeButtonOf(renderer: ReactTestRenderer): ReactTestInstance {
  return renderer.root.findByProps({ label: ConsentLabel.AGREE }).findAllByProps({ accessibilityRole: "button" })[0];
}

describe("이용 동의 화면", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("필수 항목에 동의하기 전에는 시작할 수 없다", () => {
    const renderer: ReactTestRenderer = renderConsent(() => undefined);

    expect(agreeButtonOf(renderer).props.disabled).toBe(true);
  });

  it("전체 동의를 누르고 시작하면 동의를 저장하고 다음으로 넘어간다", async () => {
    const onAgree: jest.Mock = jest.fn();
    const renderer: ReactTestRenderer = renderConsent(onAgree);

    act(() => {
      renderer.root.findByProps({ accessibilityLabel: ConsentLabel.ALL }).props.onPress();
    });
    expect(agreeButtonOf(renderer).props.disabled).toBe(false);

    await act(async () => {
      await agreeButtonOf(renderer).props.onPress();
    });

    expect(onAgree).toHaveBeenCalledTimes(1);
    expect(await AsyncStorage.getAllKeys()).toHaveLength(1);
  });
});
