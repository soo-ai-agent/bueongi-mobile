import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { NavigationSheet } from "../../../src/route/components/NavigationSheet";
import { NavigationMode, ShareNoticeTone } from "../../../src/route/enums/navigation";

const onShare: jest.Mock = jest.fn();
const onArrive: jest.Mock = jest.fn();
const onEmergency: jest.Mock = jest.fn();
const onExit: jest.Mock = jest.fn();

function renderSheet(mode: NavigationMode): ReactTestRenderer {
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = create(
      <NavigationSheet
        mode={mode}
        shareNotice={{ tone: ShareNoticeTone.NOT_SHARED, text: "", shareLabel: "보호자에게 링크 보내기" }}
        lastSentText="" nearText="" bottomInset={0} onShare={onShare} onArrive={onArrive} onConfirmArrival={jest.fn()}
        onNotYet={jest.fn()} onBackToRoute={jest.fn()} onEmergency={onEmergency} onExit={onExit}
      />,
    );
  });
  if (!renderer) {
    throw new Error("렌더 실패");
  }
  return renderer;
}

function press(renderer: ReactTestRenderer, label: string): void {
  const [button]: ReactTestInstance[] = renderer.root.findAllByProps({ accessibilityLabel: label });
  act(() => button.props.onPress());
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("길안내 하단 버튼", () => {
  it("평소 안내에서는 링크 보내기, 112 신고, 귀가 완료, 안내 종료를 함께 둔다", () => {
    const renderer: ReactTestRenderer = renderSheet(NavigationMode.GUIDING);

    press(renderer, "보호자에게 링크 보내기");
    press(renderer, "112 신고");
    press(renderer, "귀가 완료");
    press(renderer, "안내 종료");

    for (const handler of [onShare, onEmergency, onArrive, onExit]) {
      expect(handler).toHaveBeenCalledTimes(1);
    }
  });

  it.each([NavigationMode.REROUTING, NavigationMode.WEAK_GPS])("%s 에서도 112 신고와 안내 종료를 누를 수 있다", (mode: NavigationMode) => {
    const renderer: ReactTestRenderer = renderSheet(mode);

    press(renderer, "112 신고");
    press(renderer, "안내 종료");

    expect(onEmergency).toHaveBeenCalledTimes(1);
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
