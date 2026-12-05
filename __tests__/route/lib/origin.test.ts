import { OriginSource } from "../../../src/common/enums/route";
import type { CarriedOrigin, RouteOrigin } from "../../../src/common/types/types";
import { OriginLabels, OriginStatus } from "../../../src/route/enums/origin";
import { originLabelOf, originNameOf, pickOriginState, toCarriedOrigin } from "../../../src/route/lib/origin";
import type { OriginState } from "../../../src/route/types/origin";

const NO_ORIGIN: CarriedOrigin = { source: OriginSource.NONE };
const GPS_ORIGIN: RouteOrigin = { source: OriginSource.GPS, position: { lat: 37.5, lng: 127.03 } };
const CHOSEN_ORIGIN: RouteOrigin = { source: OriginSource.CHOSEN, position: { lat: 37.6, lng: 127.1 }, name: "서울역" };
const LOCATING: OriginState = { status: OriginStatus.LOCATING };
const FAILED: OriginState = { status: OriginStatus.FAILED, message: "현재 위치를 확인하지 못했어요." };

describe("출발지 상태 고르기", () => {
  it("넘겨받은 출발지가 없으면 GPS 확인 상태를 그대로 쓴다", () => {
    expect(pickOriginState(NO_ORIGIN, FAILED)).toEqual(FAILED);
  });

  it("직접 고른 출발지가 있으면 GPS 확인이 실패했어도 준비된 상태다", () => {
    expect(pickOriginState(CHOSEN_ORIGIN, FAILED)).toEqual({ status: OriginStatus.READY, origin: CHOSEN_ORIGIN });
  });

  it("홈에서 넘겨받은 GPS 출발지가 있으면 GPS 를 확인하는 중이어도 준비된 상태다", () => {
    expect(pickOriginState(GPS_ORIGIN, LOCATING)).toEqual({ status: OriginStatus.READY, origin: GPS_ORIGIN });
  });
});

describe("출발지 이름", () => {
  it("GPS 출발지는 현재 위치라고 부른다", () => {
    expect(originNameOf(GPS_ORIGIN)).toBe(OriginLabels.GPS);
  });

  it("직접 고른 출발지는 고른 장소의 이름으로 부른다", () => {
    expect(originNameOf(CHOSEN_ORIGIN)).toBe("서울역");
  });

  it("출발지가 준비되면 그 이름을 보여 준다", () => {
    expect(originLabelOf({ status: OriginStatus.READY, origin: CHOSEN_ORIGIN })).toBe("서울역");
  });

  it("출발지를 확인하는 중이거나 확인하지 못했으면 미확인이라고 보여 준다", () => {
    expect(originLabelOf(LOCATING)).toBe(OriginLabels.NOT_READY);
    expect(originLabelOf(FAILED)).toBe(OriginLabels.NOT_READY);
  });
});

describe("다른 화면으로 넘기는 출발지", () => {
  it("준비된 출발지는 고른 이름까지 그대로 넘긴다", () => {
    expect(toCarriedOrigin({ status: OriginStatus.READY, origin: CHOSEN_ORIGIN })).toEqual(CHOSEN_ORIGIN);
  });

  it("준비되지 않았으면 출발지를 넘기지 않는다", () => {
    expect(toCarriedOrigin(LOCATING)).toEqual(NO_ORIGIN);
    expect(toCarriedOrigin(FAILED)).toEqual(NO_ORIGIN);
  });
});
