import { createElement } from "react";
import type { ForwardedRef, ForwardRefExoticComponent, RefAttributes } from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { KakaoMapView } from "../../../src/map/components/KakaoMapView";
import { BASIC_MAP } from "../../../src/map/enums/basicMap";
import { MapControlLabel, MapWebViewMessageType } from "../../../src/map/enums/map";
import { MapMarkerType } from "../../../src/common/enums/map";
import { makePositionMarker } from "../../../src/common/lib/mapMarker";
import type { MapMarker } from "../../../src/common/types/map";
import type { LatLng } from "../../../src/common/types/types";

interface FakeWebViewHandle {
  injectJavaScript: (script: string) => void;
}

interface FakeWebViewProps {
  onLoadEnd: () => void;
  onMessage: (event: { nativeEvent: { data: string } }) => void;
  injectedJavaScriptBeforeContentLoaded: string;
}
type FakeWebViewComponent = ForwardRefExoticComponent<FakeWebViewProps & RefAttributes<FakeWebViewHandle>>;

const injected: string[] = [];
const NOT_RENDERED_PROPS: FakeWebViewProps = {
  onLoadEnd: () => {}, onMessage: () => {}, injectedJavaScriptBeforeContentLoaded: "",
};
let webViewProps: FakeWebViewProps = NOT_RENDERED_PROPS;

jest.mock("react-native-webview", () => {
  const react: typeof import("react") = jest.requireActual<typeof import("react")>("react");
  const WebView: FakeWebViewComponent = react.forwardRef<FakeWebViewHandle, FakeWebViewProps>(
    function FakeWebView(props: FakeWebViewProps, ref: ForwardedRef<FakeWebViewHandle>): null {
      webViewProps = props;
      react.useImperativeHandle(ref, () => ({
        injectJavaScript: (script: string) => {
          injected.push(script);
        },
      }));
      return null;
    },
  );
  return { WebView };
});

const DESTINATION: LatLng = { lat: 37.5045, lng: 127.049 };

function renderMap(extraProps: Record<string, unknown> = {}): ReactTestRenderer {
  let tree: ReactTestRenderer | undefined;
  act(() => {
    tree = create(
      createElement(KakaoMapView, {
        ...BASIC_MAP,
        center: DESTINATION,
        level: 2,
        markers: [makePositionMarker(MapMarkerType.END, DESTINATION)],
        style: {},
        ...extraProps,
      }),
    );
  });
  if (!tree) {
    throw new Error("렌더 실패");
  }
  return tree;
}

beforeEach(() => {
  injected.length = 0;
  webViewProps = NOT_RENDERED_PROPS;
});

describe("KakaoMapView (지도 payload 전달)", () => {
  it("마운트 시 중심·배율을 담은 갱신 스크립트를 지도 문서로 보낸다", () => {
    renderMap();
    const update: string | undefined = injected.find((script: string) => script.includes("__update"));
    expect(update).toContain('"lat":37.5045');
    expect(update).toContain('"level":2');
  });

  it("문서 로드가 끝나면 payload 를 한 번 더 보낸다 — 로드 전 주입이 빠진 Android 에서 지도가 기본 중심에 머물지 않게", () => {
    renderMap();
    const before: number = injected.filter((script: string) => script.includes("__update")).length;
    act(() => {
      webViewProps.onLoadEnd();
    });
    const after: number = injected.filter((script: string) => script.includes("__update")).length;
    expect(after).toBe(before + 1);
    expect(injected[injected.length - 1]).toContain('"lat":37.5045');
  });

  it("방향 삼각형은 켠 화면(길안내)만 payload 에 담는다 — 홈에서는 뜨지 않는다", () => {
    renderMap({ deviceDirection: 45 });
    expect(injected.find((
      script: string,
    ) => script.includes("__update"))).toContain('"shouldShowHeadingIndicator":false');

    injected.length = 0;
    renderMap({ deviceDirection: 45, shouldShowDirection: true });
    const update: string | undefined = injected.find((script: string) => script.includes("__update"));
    expect(update).toContain('"shouldShowHeadingIndicator":true');
    expect(update).toContain('"isMarkerCardDocked":');
    expect(update).toContain('"alternativeRoutes":');
    expect(update).toContain('"selectedRouteLabel":');
  });

  it("휴대폰 방향은 갱신 payload 가 아니라 전용 창구로 보낸다 — 매번 다시 그리면 날갯짓이 끊긴다", () => {
    const markers: MapMarker[] = [makePositionMarker(MapMarkerType.END, DESTINATION)];
    const tree: ReactTestRenderer = renderMap({ markers, deviceDirection: 45 });
    injected.length = 0;

    act(() => {
      tree.update(createElement(KakaoMapView, {
        ...BASIC_MAP,
        center: DESTINATION, level: 2, markers, style: {}, deviceDirection: 90
      }));
    });

    expect(injected.filter((script: string) => script.includes("__update"))).toHaveLength(0);
    expect(injected).toContainEqual(expect.stringContaining("__setOwlDirection(90)"));
  });

  it("지도 회전을 켜지 않았으면 휴대폰 방향이 바뀌어도 북쪽 고정을 다시 보내지 않는다", () => {
    const markers: MapMarker[] = [makePositionMarker(MapMarkerType.END, DESTINATION)];
    const tree: ReactTestRenderer = renderMap({ markers, deviceDirection: 45 });
    expect(injected).toContainEqual(expect.stringContaining("__setHeading(0)"));
    injected.length = 0;

    act(() => {
      tree.update(createElement(KakaoMapView, {
        ...BASIC_MAP,
        center: DESTINATION, level: 2, markers, style: {}, deviceDirection: 90
      }));
    });

    expect(injected.filter((script: string) => script.includes("__setHeading("))).toHaveLength(0);
  });

  it("콘텐츠 로드 전 주입에도 같은 payload 를 실어 빠른 경로를 유지한다", () => {
    renderMap();
    expect(webViewProps.injectedJavaScriptBeforeContentLoaded).toContain('"lat":37.5045');
  });
});

describe("KakaoMapView (현재 위치로 이동 버튼)", () => {
  const HERE: LatLng = { lat: 37.4981, lng: 127.0276 };

  it("현재 위치 마커가 있으면 버튼을 보여 주고, 누르면 그 마커의 좌표로 지도를 옮긴다", () => {
    const markers: MapMarker[] = [makePositionMarker(MapMarkerType.CURRENT_LOCATION, HERE)];
    const tree: ReactTestRenderer = renderMap({ markers, shouldShowLocationControls: true });
    injected.length = 0;

    act(() => {
      tree.root.findByProps({ accessibilityLabel: "현재 위치로 이동" }).props.onPress();
    });

    expect(injected).toEqual([`window.__centerOn && window.__centerOn(${JSON.stringify(HERE)}); true;`]);
  });

  it("현재 위치 마커가 없으면 버튼을 보여 주지 않는다", () => {
    const tree: ReactTestRenderer = renderMap({ shouldShowLocationControls: true });

    expect(tree.root.findAllByProps({ accessibilityLabel: "현재 위치로 이동" })).toHaveLength(0);
  });
});

describe("KakaoMapView (시설 카드와 지도 버튼)", () => {
  function sendCardHeight(height: number): void {
    const data: string = JSON.stringify({ type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height });
    act(() => webViewProps.onMessage({ nativeEvent: { data } }));
  }

  it("시설 카드가 열려 있는 동안에는 카드를 가리는 지도 버튼을 숨긴다", () => {
    const tree: ReactTestRenderer = renderMap({ shouldShowLocationControls: true });
    const countZoomButtons = (): number =>
      tree.root.findAllByProps({ accessibilityLabel: MapControlLabel.ZOOM_IN }).length;
    expect(countZoomButtons()).toBeGreaterThan(0);

    sendCardHeight(180);
    expect(countZoomButtons()).toBe(0);

    sendCardHeight(0);
    expect(countZoomButtons()).toBeGreaterThan(0);
  });
});
