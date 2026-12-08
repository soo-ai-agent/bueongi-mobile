import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { AppState, type AppStateEvent, type AppStateStatus } from "react-native";
import { ShareDisclosureResultMessages } from "../../../src/share/enums/share";
import { useBackgroundShareDisclosure } from "../../../src/share/hooks/useBackgroundShareDisclosure";
import type { BackgroundShareDisclosure } from "../../../src/share/hooks/useBackgroundShareDisclosure";
import { useBackgroundShareTracking } from "../../../src/share/hooks/useBackgroundShareTracking";

let mockCalls: string[] = [];
let mockIsGranted: boolean = false;
let mockPendingStart: Promise<void> = Promise.resolve();

jest.mock("../../../src/share/api/backgroundShareLocation", () => ({
  requestBackgroundShareLocationPermission: (): Promise<boolean> => {
    mockCalls.push("request");
    return Promise.resolve(true);
  },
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
  isBackgroundShareGranted: (): Promise<boolean> => Promise.resolve(mockIsGranted),
}));
jest.mock("../../../src/common/lib/notify", () => ({
  notify: { info: (message: string): void => void mockCalls.push(`info:${message}`) },
}));

let tree: ReactTestRenderer | undefined;
let changeAppState: (state: AppStateStatus) => void = () => undefined;

let sharing: BackgroundShareDisclosure;

function Host(): null {
  sharing = useBackgroundShareDisclosure();
  useBackgroundShareTracking(true);
  return null;
}

async function appBecomes(state: AppStateStatus): Promise<void> {
  await act(async () => {
    changeAppState(state);
  });
}

beforeEach(async () => {
  mockCalls = [];
  mockIsGranted = false;
  mockPendingStart = Promise.resolve();
  jest.spyOn(AppState, "addEventListener").mockImplementation((
    _type: AppStateEvent, listener: (state: AppStateStatus) => void,
  ) => {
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
    mockPendingStart = new Promise<void>((resolve: (value: void | PromiseLike<void>) => void) => {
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

describe("화면 꺼짐 뒤 전송 고지", () => {
  it("백그라운드 권한이 없으면 고지를 열고, 동의하면 닫은 뒤 OS 권한을 요청한다", async () => {
    await act(async () => {
      await sharing.askBackgroundSharing();
    });
    expect(sharing.isDisclosureOpen).toBe(true);

    await act(async () => {
      sharing.acceptBackgroundSharing();
    });

    expect(sharing.isDisclosureOpen).toBe(false);
    expect(mockCalls).toEqual(["request"]);
  });

  it("거절하면 OS 권한을 묻지 않고 화면이 켜진 동안만 공유된다고 알린다", async () => {
    await act(async () => {
      await sharing.askBackgroundSharing();
    });

    await act(async () => {
      sharing.declineBackgroundSharing();
    });

    expect(sharing.isDisclosureOpen).toBe(false);
    expect(mockCalls).toEqual([`info:${ShareDisclosureResultMessages.FOREGROUND_ONLY}`]);
  });

  it("이미 권한이 있으면 고지를 열지 않는다", async () => {
    mockIsGranted = true;

    await act(async () => {
      await sharing.askBackgroundSharing();
    });

    expect(sharing.isDisclosureOpen).toBe(false);
  });
});
