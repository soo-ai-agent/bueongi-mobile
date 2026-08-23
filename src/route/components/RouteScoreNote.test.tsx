import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Text } from "react-native";
import { RouteScoreNote } from "./RouteScoreNote";
import { RouteScoreMessages } from "../enums/routeScore";

function renderNote(summary: string = ""): ReactTestRenderer {
  let tree: ReactTestRenderer | undefined;
  act(() => {
    tree = create(<RouteScoreNote summary={summary} />);
  });
  if (!tree) {
    throw new Error("렌더 실패");
  }
  return tree;
}

function shownTexts(tree: ReactTestRenderer): string[] {
  return tree.root.findAllByType(Text).map((node) => String(node.props.children));
}

describe("안심 점수 안내", () => {
  it("한 줄 요약은 준 화면에만 붙는다 — 경로 선택에는 설명만 둔다", () => {
    expect(shownTexts(renderNote())).not.toContain(RouteScoreMessages.DETAIL_SUMMARY);
    expect(shownTexts(renderNote(RouteScoreMessages.DETAIL_SUMMARY)))
      .toContain(RouteScoreMessages.DETAIL_SUMMARY);
  });

  it("자세한 규칙은 접혀 있다 — 상시 노출하면 설명이 경로보다 커진다", () => {
    const texts: string[] = shownTexts(renderNote());

    expect(texts).not.toContain(RouteScoreMessages.DENSITY);
    expect(texts).toContain(RouteScoreMessages.TOGGLE_OPEN);
  });

  it("카드 어디를 눌러도 펼쳐지고 다시 누르면 접힌다", () => {
    const tree: ReactTestRenderer = renderNote();
    const card = tree.root.findByProps({ accessibilityRole: "button" });

    act(() => {
      card.props.onPress();
    });
    expect(shownTexts(tree)).toContain(RouteScoreMessages.DENSITY);

    act(() => {
      card.props.onPress();
    });
    expect(shownTexts(tree)).not.toContain(RouteScoreMessages.DENSITY);
  });

  it("펼치면 점수가 밀도 기준이라는 것과 후보에서 빠지는 길을 밝힌다", () => {
    const tree: ReactTestRenderer = renderNote();

    act(() => {
      tree.root.findByProps({ accessibilityRole: "button" }).props.onPress();
    });

    const texts: string[] = shownTexts(tree);
    expect(texts).toContain(RouteScoreMessages.DENSITY);
    expect(texts).toContain(RouteScoreMessages.SATURATION);
    expect(texts).toContain(RouteScoreMessages.DETOUR_BUDGET);
    expect(texts).toContain(RouteScoreMessages.MERGE);
  });
});
