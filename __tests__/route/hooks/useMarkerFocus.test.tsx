import type { ReactElement } from "react";
import { act, create } from "react-test-renderer";
import { MapMarkerType } from "../../../src/common/enums/map";
import { useMarkerFocus } from "../../../src/route/hooks/useMarkerFocus";
import type { MarkerFocus } from "../../../src/route/hooks/useMarkerFocus";

describe("useMarkerFocus", () => {
  it("같은 종류를 다시 골라도 요청 번호가 올라간다", () => {
    let latest: MarkerFocus = {} as MarkerFocus;
    function Probe(): ReactElement | null {
      latest = useMarkerFocus();
      return null;
    }
    act(() => {
      create(<Probe />);
    });
    expect(latest.focusedMarkerType.requestId).toBe(0);

    act(() => latest.focusOn(MapMarkerType.CCTV));
    act(() => latest.focusOn(MapMarkerType.CCTV));

    expect(latest.focusedMarkerType).toEqual({ type: MapMarkerType.CCTV, requestId: 2 });
  });
});
