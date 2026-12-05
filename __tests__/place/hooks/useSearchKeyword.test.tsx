import { act, create } from "react-test-renderer";
import { useSearchKeyword } from "../../../src/place/hooks/useSearchKeyword";
import type { SearchKeyword } from "../../../src/place/hooks/useSearchKeyword";

let seen: SearchKeyword = { keyword: "", changeKeyword: () => {} };

function Host({ initialKeyword }: { initialKeyword: string }): null {
  seen = useSearchKeyword(initialKeyword);
  return null;
}

describe("검색바 검색어", () => {
  it("화면을 열 때 넘어온 검색어로 시작한다", () => {
    act(() => {
      create(<Host initialKeyword="강남역" />);
    });

    expect(seen.keyword).toBe("강남역");
  });

  it("입력한 검색어로 바뀐다", () => {
    act(() => {
      create(<Host initialKeyword="강남역" />);
    });

    act(() => {
      seen.changeKeyword("역삼역");
    });

    expect(seen.keyword).toBe("역삼역");
  });
});
