import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { AppState, type AppStateStatus } from "react-native";
import { useBackgroundSharing } from "../../../src/share/hooks/useBackgroundSharing";

let mockCalls: string[] = [];
let mockPendingStart: Promise<void> = Promise.resolve();

jest.mock("../../../src/share/api/backgroundShareLocation", () => ({
  startBackgroundShareLocation: async (): Promise<boolean> => {
    mockCalls.push("start");
    await mockPendingStart;
    mockCalls.push("started");
    return true;
  },
  stopBackgroundShareLocation: (): Promise<void> => {
    mockCalls.push("stop");
    return Promise.resolve();
  },
}));
jest.mock("../../../src/share/services/backgroundShareDisclosure", () => ({
  ensureBackgroundShareLocationPermission: (): Promise<boolean> => Promise.resolve(true),
}));

let tree: ReactTestRenderer | undefined;
let changeAppState: (state: AppStateStatus) => void = () => undefined;

function Host(): null {
  useBackgroundSharing(true);
  return null;
}

async function appBecomes(state: AppStateStatus): Promise<void> {
  await act(async () => {
    changeAppState(state);
  });
}

beforeEach(async () => {
  mockCalls = [];
  mockPendingStart = Promise.resolve();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_type, listener) => {
    changeAppState = listener;
    return { remove: () => undefined };
  });
  await act(async () => {
    tree = create(<Host />);
  });
});

afterEach(async () => {
  await act(async () => {
    tree?.unmount();
  });
  tree = undefined;
  jest.restoreAllMocks();
});

describe("화면 상태에 따른 백그라운드 위치 전환", () => {
  it("앱이 백그라운드로 가면 백그라운드 전송을 켠다", async () => {
    await appBecomes("background");

    expect(mockCalls).toEqual(["start", "started"]);
  });

  it("iOS 공유 시트처럼 잠깐 비활성(inactive)일 때는 켜지 않는다 — 화면 전송과 이중으로 보내지 않는다", async () => {
    await appBecomes("inactive");

    expect(mockCalls).toEqual([]);
  });

  it("켜는 중에 화면으로 돌아오면 다 켜진 뒤에 끈다 — 끄기가 먼저 끝나 추적이 남는 일이 없다", async () => {
    let finishStart: () => void = () => {};
    mockPendingStart = new Promise<void>((resolve) => {
      finishStart = resolve;
    });
    await appBecomes("background");

    await appBecomes("active");
    expect(mockCalls).toEqual(["start"]);
    await act(async () => {
      finishStart();
    });

    expect(mockCalls).toEqual(["start", "started", "stop"]);
  });
});
