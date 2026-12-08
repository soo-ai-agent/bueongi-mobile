import type { ReactElement } from "react";
import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PlaceSearchStatus } from "../../../src/place/enums/placeSearch";
import { usePlaceSearch } from "../../../src/place/hooks/usePlaceSearch";
import type { PlaceSearch } from "../../../src/place/hooks/usePlaceSearch";

const mockSearchPlaces: jest.Mock = jest.fn(() => Promise.resolve([]));

jest.mock("../../../src/place/api/places", () => ({
  PlaceSearchUnavailableError: class extends Error {},
  searchPlaces: (keyword: string): Promise<never[]> => mockSearchPlaces(keyword),
}));

let seen: PlaceSearch = {
  results: [], searchStatus: PlaceSearchStatus.SEARCHING, retry: () => {}, searchNow: () => {}
};

function Host({ keyword }: { keyword: string }): null {
  seen = usePlaceSearch(keyword);
  return null;
}

const queryClient: QueryClient = new QueryClient();

function HostWithQueryClient({ keyword }: { keyword: string }): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <Host keyword={keyword} />
    </QueryClientProvider>
  );
}

describe("장소 검색", () => {
  it("한 글자 검색어는 서버에 묻지 않고, 결과 없음으로 알리지도 않는다", async () => {
    const renderers: ReactTestRenderer[] = [];
    await act(async () => {
      renderers.push(create(<HostWithQueryClient keyword="강" />));
    });

    expect(mockSearchPlaces).not.toHaveBeenCalled();
    expect(seen.searchStatus).toBe(PlaceSearchStatus.KEYWORD_TOO_SHORT);

    await act(async () => {
      renderers.forEach((renderer: ReactTestRenderer) => renderer.unmount());
    });
    queryClient.clear();
  });
});
