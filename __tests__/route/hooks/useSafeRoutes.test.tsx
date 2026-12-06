import type { ReactElement } from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { LatLng, NativeDestination, RouteOption } from "../../../src/common/types/types";
import { OriginSource } from "../../../src/common/enums/route";
import type { DestinationSelection } from "../../../src/place/types/place";
import { OriginStatus } from "../../../src/route/enums/origin";
import type { OriginState } from "../../../src/route/types/origin";
import { useSafeRoutes } from "../../../src/route/hooks/useSafeRoutes";
import type { SafeRoutes } from "../../../src/route/hooks/useSafeRoutes";
import { RouteSearchBasis, RouteSearchMessages, SafetyPreference } from "../../../src/route/enums/routeSearch";
import type { RouteSearchRequest } from "../../../src/route/types/routeComparison";
import { searchSafeRoutes } from "../../../src/route/services/safeRoutes";

jest.mock("../../../src/route/services/safeRoutes");

const ORIGIN: LatLng = { lat: 37.5, lng: 127.03 };
const DESTINATION: NativeDestination = { name: "집", address: "", lat: 37.51, lng: 127.04 };
const READY_ORIGIN: OriginState = {
  status: OriginStatus.READY, origin: { source: OriginSource.GPS, position: ORIGIN }
};
const SELECTED_DESTINATION: DestinationSelection = { isSelected: true, destination: DESTINATION };

const SAFE_REQUEST: RouteSearchRequest = { basis: RouteSearchBasis.SAFE, attempt: 0 };
const MAIN_ROAD_REQUEST: RouteSearchRequest = { basis: RouteSearchBasis.MAIN_ROAD, attempt: 1 };

let safeRoutes: SafeRoutes;
let tree: ReactTestRenderer | undefined;
let queryClient: QueryClient;

function Host({ searchRequest }: { searchRequest: RouteSearchRequest }): null {
  safeRoutes = useSafeRoutes(READY_ORIGIN, SELECTED_DESTINATION, true, searchRequest);
  return null;
}

function HostWithQueryClient({ searchRequest }: { searchRequest: RouteSearchRequest }): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <Host searchRequest={searchRequest} />
    </QueryClientProvider>
  );
}

async function flushQueryNotifications(): Promise<void> {
  await act(async () => {
    await new Promise<void>((resolve: () => void): void => {
      setTimeout(resolve, 0);
    });
  });
}

async function waitForFetchToFinish(): Promise<void> {
  while (queryClient.isFetching() > 0) {
    await flushQueryNotifications();
  }
  await flushQueryNotifications();
}

describe("안심 경로 조회 상태", () => {
  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    queryClient.clear();
    jest.clearAllMocks();
  });

  it("조회에 실패한 뒤 큰길 기준으로 다시 찾는 동안에도 불러오는 중으로 표시한다", async () => {
    jest.mocked(searchSafeRoutes).mockRejectedValueOnce(new Error("network"));
    act(() => {
      tree = create(<HostWithQueryClient searchRequest={SAFE_REQUEST} />);
    });
    await waitForFetchToFinish();
    expect(safeRoutes.isRoutesLoading).toBe(false);
    expect(safeRoutes.routesError).toBe(RouteSearchMessages.LOAD_FAILED);
    expect(jest.mocked(searchSafeRoutes).mock.calls[0][2]).toMatchObject({ safetyPreference: SafetyPreference.SAFE });

    jest.mocked(searchSafeRoutes).mockReturnValue(new Promise<RouteOption[]>((): void => {}));
    act(() => {
      tree?.update(<HostWithQueryClient searchRequest={MAIN_ROAD_REQUEST} />);
    });
    await flushQueryNotifications();

    expect(safeRoutes.isRoutesLoading).toBe(true);
    expect(jest.mocked(searchSafeRoutes).mock.calls[1][2]).not.toHaveProperty("safetyPreference");
  });
});
