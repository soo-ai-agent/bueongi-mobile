import { act, create } from "react-test-renderer";
import type { Animated } from "react-native";
import { shouldDismissSheet, useDraggableSheet, type DraggableSheet } from "../../../src/common/hooks/useDraggableSheet";

let sheet: DraggableSheet;

/** Animated 는 계산된 값을 공개 타입으로 내주지 않는다 — 테스트에서만 내부 접근자를 쓴다. */
function currentValue(animated: Animated.AnimatedInterpolation<number>): number {
  return (animated as unknown as { __getValue: () => number }).__getValue();
}

function Host() {
  sheet = useDraggableSheet(true, () => {});
  return null;
}

describe("시트를 내릴 때 뒤 배경", () => {
  it("시트만 내려가고 배경은 제자리에서 옅어진다", () => {
    act(() => {
      create(<Host />);
    });

    sheet.translateY.setValue(0);
    expect(currentValue(sheet.backdropOpacity)).toBe(1);

    sheet.translateY.setValue(130);
    expect(currentValue(sheet.backdropOpacity)).toBeCloseTo(0.5, 1);

    sheet.translateY.setValue(400);
    expect(currentValue(sheet.backdropOpacity)).toBe(0);
  });
});

describe("shouldDismissSheet", () => {
  it("조금 끌었다 놓으면 제자리로 돌아온다", () => {
    expect(shouldDismissSheet(40, 0.1)).toBe(false);
  });

  it("충분히 끌어내리면 닫는다", () => {
    expect(shouldDismissSheet(120, 0.1)).toBe(true);
  });

  it("덜 끌었어도 아래로 튕기면 닫는다 — 짧고 빠른 손짓도 내리는 뜻이다", () => {
    expect(shouldDismissSheet(30, 1.2)).toBe(true);
  });

  it("위로 끄는 손짓으로는 닫지 않는다", () => {
    expect(shouldDismissSheet(-120, -1.2)).toBe(false);
  });
});
