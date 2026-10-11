import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { usePlaceSearchScreen } from "../../../src/place/hooks/usePlaceSearchScreen";

jest.mock("../../../src/place/hooks/usePlaceSearch", () => ({
  usePlaceSearch: () => ({ results: [], searching: false, problem: false, retry: () => {} }),
}));
jest.mock("../../../src/place/api/placeStorage", () => ({
  loadRecentDestinations: () => Promise.resolve([]),
  setSlotPlace: () => Promise.resolve({ result: "saved" }),
  setSelectedDestination: () => Promise.resolve(),
}));

const NO_NAVIGATION = {
  goToRouteComparisonWithOrigin: () => {},
  goToConfirmLocation: () => {},
  goBack: () => {},
};

let seenKeyword: string = "";

function Host({ initialKeyword }: { initialKeyword: string }) {
  seenKeyword = usePlaceSearchScreen({ asOrigin: false, initialKeyword }, NO_NAVIGATION).keyword;
  return null;
}

async function renderWith(initialKeyword: string): Promise<ReactTestRenderer> {
  let tree: ReactTestRenderer | undefined;
  // 최근 검색 불러오기가 렌더 뒤 비동기로 상태를 바꾼다 — 그것까지 흘려보내고 단언한다.
  await act(async () => {
    tree = create(<Host initialKeyword={initialKeyword} />);
  });
  if (!tree) {
    throw new Error("렌더 실패");
  }
  return tree;
}

describe("검색바 초기 검색어", () => {
  it("그냥 검색하러 들어오면 비어 있다", async () => {
    await renderWith("");

    expect(seenKeyword).toBe("");
  });

  it("고치러 들어오면 지금 목적지가 채워진다", async () => {
    await renderWith("강남역");

    expect(seenKeyword).toBe("강남역");
  });

  it("살아 있는 검색 화면으로 되돌아와도 넘어온 검색어를 따라간다", async () => {
    // 경로 화면의 '변경'은 화면을 새로 열지 않고 스택에 남아 있는 화면으로 돌아간다 —
    // 그때는 useState 초기값이 다시 쓰이지 않아 이 재동기화가 없으면 빈 채로 남는다.
    const tree: ReactTestRenderer = await renderWith("");

    act(() => {
      tree.update(<Host initialKeyword="강남역" />);
    });

    expect(seenKeyword).toBe("강남역");
  });
});
