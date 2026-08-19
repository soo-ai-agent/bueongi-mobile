import { shouldDismissSheet } from "./useDraggableSheet";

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
