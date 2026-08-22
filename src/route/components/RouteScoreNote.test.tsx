import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Text } from "react-native";
import { RouteScoreNote } from "./RouteScoreNote";
import { RouteScoreMessages, routeCandidateSummaryMessage } from "../enums/routeScore";

function renderNote(): ReactTestRenderer {
  let tree: ReactTestRenderer | undefined;
  act(() => {
    tree = create(<RouteScoreNote summary={routeCandidateSummaryMessage(2)} />);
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
  it("후보가 몇 개였는지 늘 보인다 — '가장 안전한 길'이 아니라 '받은 후보 중 높은 순서'다", () => {
    const texts: string[] = shownTexts(renderNote());

    expect(texts).toContain("이 구간에서 받은 후보 2개 중 점수가 높은 순서예요.");
  });

  it("자세한 규칙은 접혀 있다 — 상시 노출하면 설명이 경로보다 커진다", () => {
    const texts: string[] = shownTexts(renderNote());

    expect(texts).not.toContain(RouteScoreMessages.DENSITY);
    expect(texts).toContain(RouteScoreMessages.TOGGLE_OPEN);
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
