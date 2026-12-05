import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { Animated } from "react-native";
import { shouldDismissSheet } from "../../../src/route/lib/sheetDismiss";
import { useDraggableSheet, type DraggableSheet } from "../../../src/route/hooks/useDraggableSheet";

let sheet: DraggableSheet;
let tree: ReactTestRenderer | undefined;

function readValueThroughInternalGetter(animated: Animated.AnimatedInterpolation<number>): number {
  if (!("__getValue" in animated) || typeof animated.__getValue !== "function") {
    throw new Error("Animated 내부 접근자 __getValue 가 없다");
  }
  const value: unknown = animated.__getValue();
  if (typeof value !== "number") {
    throw new Error("Animated 값이 숫자가 아니다");
  }
  return value;
}

function Host(): null {
  sheet = useDraggableSheet(true, () => {});
  return null;
}

describe("시트를 내릴 때 뒤 배경", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    jest.useRealTimers();
  });

  it("끌어내린 만큼 배경이 옅어지고 260px 을 넘기면 다 걷힌다", () => {
    act(() => {
      tree = create(<Host />);
    });

    sheet.translateY.setValue(0);
    expect(readValueThroughInternalGetter(sheet.backdropOpacity)).toBe(1);

    sheet.translateY.setValue(130);
    expect(readValueThroughInternalGetter(sheet.backdropOpacity)).toBeCloseTo(0.5, 1);

    sheet.translateY.setValue(400);
    expect(readValueThroughInternalGetter(sheet.backdropOpacity)).toBe(0);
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
