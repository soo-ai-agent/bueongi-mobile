import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { useSearchKeyword } from "../../../src/place/hooks/useSearchKeyword";

let seenKeyword: string = "";

function Host({ initialKeyword }: { initialKeyword: string }): null {
  seenKeyword = useSearchKeyword(initialKeyword).keyword;
  return null;
}

describe("검색바 초기 검색어", () => {
  it("살아 있는 검색 화면으로 되돌아와도 넘어온 검색어를 따라간다", () => {
    // 경로 화면의 '변경'은 화면을 새로 열지 않고 스택에 남아 있는 화면으로 돌아간다 —
    // 그때는 useState 초기값이 다시 쓰이지 않아 이 재동기화가 없으면 빈 채로 남는다.
    let tree: ReactTestRenderer | undefined;
    act(() => {
      tree = create(<Host initialKeyword="" />);
    });
    if (!tree) {
      throw new Error("렌더 실패");
    }
    const rendered: ReactTestRenderer = tree;

    act(() => {
      rendered.update(<Host initialKeyword="강남역" />);
    });

    expect(seenKeyword).toBe("강남역");
  });
});
