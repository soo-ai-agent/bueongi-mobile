type InterstitialModule = typeof import("../../../src/route/lib/fullAd");

const mockAdListeners: Map<string, () => void> = new Map<string, () => void>();
const mockShow: jest.Mock<Promise<void>, []> = jest.fn<Promise<void>, []>();

jest.mock("../../../src/common/lib/ads/admob", () => ({
  getAdMob: () => ({
    isAvailable: true,
    admob: {
      TestIds: { INTERSTITIAL: "test-interstitial" },
      AdEventType: { LOADED: "loaded", CLOSED: "closed", ERROR: "error" },
      InterstitialAd: {
        createForAdRequest: () => ({
          addAdEventListener: (type: string, listener: () => void): void => {
            mockAdListeners.set(type, listener);
          },
          load: (): void => {},
          show: mockShow,
        }),
      },
    },
  }),
}));

function loadInterstitialWithLoadedAd(): InterstitialModule {
  let fullAd: InterstitialModule | undefined;
  jest.isolateModules(() => {
    fullAd = require("../../../src/route/lib/fullAd");
  });
  if (!fullAd) {
    throw new Error("full ad module did not load");
  }
  fullAd.loadFullAd();
  emitAdEvent("loaded");
  return fullAd;
}

function emitAdEvent(type: string): void {
  mockAdListeners.get(type)?.();
}

async function settlePromises(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe("showFullAd (전면 광고 표시)", () => {
  beforeEach(() => {
    mockAdListeners.clear();
    mockShow.mockReset();
  });

  it("show 가 거부되면 표시 중 상태를 풀어 다음 호출에서 다시 띄운다", async () => {
    mockShow.mockRejectedValueOnce(new Error("show failed")).mockResolvedValue(undefined);
    const fullAd: InterstitialModule = loadInterstitialWithLoadedAd();

    fullAd.showFullAd();
    await settlePromises();
    fullAd.showFullAd();

    expect(mockShow).toHaveBeenCalledTimes(2);
  });

  it("표시 중 ERROR 이벤트가 오면 표시 중 상태를 풀어, 다시 로드된 광고를 띄운다", () => {
    mockShow.mockResolvedValue(undefined);
    const fullAd: InterstitialModule = loadInterstitialWithLoadedAd();

    fullAd.showFullAd();
    emitAdEvent("error");
    emitAdEvent("loaded");
    fullAd.showFullAd();

    expect(mockShow).toHaveBeenCalledTimes(2);
  });

  it("광고가 떠 있는 동안에는 다시 띄우지 않는다", () => {
    mockShow.mockResolvedValue(undefined);
    const fullAd: InterstitialModule = loadInterstitialWithLoadedAd();

    fullAd.showFullAd();
    fullAd.showFullAd();

    expect(mockShow).toHaveBeenCalledTimes(1);
  });
});
