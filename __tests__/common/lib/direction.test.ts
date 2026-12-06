import { pickDirectionDegrees } from "../../../src/common/lib/direction";

describe("pickDirectionDegrees", () => {
  it("2도보다 적게 돌면 이전 방향을 유지한다", () => {
    expect(pickDirectionDegrees(90, 91.4)).toBe(90);
  });

  it("2도 이상 돌면 정수로 반올림한 새 방향을 낸다", () => {
    expect(pickDirectionDegrees(90, 92.6)).toBe(93);
  });

  it("0도와 359도 사이는 가까운 방향으로 본다", () => {
    expect(pickDirectionDegrees(0, 359.2)).toBe(0);
    expect(pickDirectionDegrees(0, 357)).toBe(357);
  });
});
