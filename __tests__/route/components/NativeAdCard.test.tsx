import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { getAdMob } from "../../../src/common/lib/ads/admob";
import { NativeAdCard } from "../../../src/route/components/NativeAdCard";

jest.mock("../../../src/common/lib/ads/admob");
jest.mock("react-native-google-mobile-ads", () => ({
  TestIds: { NATIVE: "test-native-unit" },
  NativeAd: { createForAdRequest: jest.fn() },
}));

const admob: typeof import("react-native-google-mobile-ads") = jest.requireMock("react-native-google-mobile-ads");

let tree: ReactTestRenderer | undefined;

describe("도착 화면 네이티브 광고 카드", () => {
  beforeEach(() => {
    jest.mocked(getAdMob).mockReturnValue(admob);
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    jest.clearAllMocks();
  });

  it("광고를 불러오는 동안에는 자리를 잡아 둔다", () => {
    jest.mocked(admob.NativeAd.createForAdRequest).mockReturnValue(new Promise<never>((): void => {}));

    act(() => {
      tree = create(<NativeAdCard admobNativeId="" />);
    });

    expect(tree?.toJSON()).not.toBeNull();
  });

  it("광고를 불러오지 못하면 빈 자리를 남기지 않고 아무것도 그리지 않는다", async () => {
    jest.mocked(admob.NativeAd.createForAdRequest).mockRejectedValue(new Error("no fill"));

    await act(async () => {
      tree = create(<NativeAdCard admobNativeId="" />);
    });

    expect(tree?.toJSON()).toBeNull();
  });
});
