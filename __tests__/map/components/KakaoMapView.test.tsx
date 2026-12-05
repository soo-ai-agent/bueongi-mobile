import { createElement } from "react";
import type { ForwardedRef, ForwardRefExoticComponent, RefAttributes } from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { KakaoMapView } from "../../../src/map/components/KakaoMapView";
import { MapMarkerType } from "../../../src/common/enums/map";
import type { MapMarker } from "../../../src/common/types/map";
import type { LatLng } from "../../../src/common/types/types";

interface FakeWebViewHandle {
  injectJavaScript: (script: string) => void;
}

type FakeWebViewProps = Record<string, unknown>;
type FakeWebViewComponent = ForwardRefExoticComponent<FakeWebViewProps & RefAttributes<FakeWebViewHandle>>;

const injected: string[] = [];
let webViewProps: Record<string, unknown> = {};

// WebView 는 네이티브 뷰라 테스트에서 대역으로 바꾸고, 주입되는 스크립트를 모은다.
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
        center: DESTINATION,
        level: 2,
        markers: [{ ...DESTINATION, type: MapMarkerType.END }],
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
  webViewProps = {};
});

describe("KakaoMapView (지도 payload 전달)", () => {
  it("마운트 시 중심·배율을 담은 갱신 스크립트를 지도 문서로 보낸다", () => {
    renderMap();
    const update: string | undefined = injected.find((script) => script.includes("__update"));
    expect(update).toContain('"lat":37.5045');
    expect(update).toContain('"level":2');
  });

  it("문서 로드가 끝나면 payload 를 한 번 더 보낸다 — 콘텐츠 로드 전 주입이 보장되지 않는 Android 대비", () => {
    renderMap();
    const before: number = injected.filter((script) => script.includes("__update")).length;
    act(() => {
      (webViewProps.onLoadEnd as () => void)();
    });
    const after: number = injected.filter((script) => script.includes("__update")).length;
    // 이 재전송이 없으면 정적 화면(목적지 확인)의 지도가 기본 중심(서울)에 머문다.
    expect(after).toBe(before + 1);
    expect(injected[injected.length - 1]).toContain('"lat":37.5045');
  });

  it("방향 삼각형은 켠 화면(길안내)만 payload 에 담는다 — 홈에서는 뜨지 않는다", () => {
    renderMap({ deviceDirection: 45 });
    expect(injected.find((script) => script.includes("__update"))).toContain('"showHeading":false');

    injected.length = 0;
    renderMap({ deviceDirection: 45, shouldShowHeadingIndicator: true });
    const update: string | undefined = injected.find((script) => script.includes("__update"));
    expect(update).toContain('"showHeading":true');
  });

  it("휴대폰 방향은 갱신 payload 가 아니라 전용 창구로 보낸다 — 매번 다시 그리면 날갯짓이 끊긴다", () => {
    const markers: MapMarker[] = [{ ...DESTINATION, type: MapMarkerType.END }];
    const tree: ReactTestRenderer = renderMap({ markers, deviceDirection: 45 });
    injected.length = 0;

    act(() => {
      tree.update(createElement(KakaoMapView, {
        center: DESTINATION, level: 2, markers, style: {}, deviceDirection: 90
      }));
    });

    expect(injected.filter((script) => script.includes("__update"))).toHaveLength(0);
    expect(injected).toContainEqual(expect.stringContaining("__setOwlDirection(90)"));
  });

  it("콘텐츠 로드 전 주입에도 같은 payload 를 실어 빠른 경로를 유지한다", () => {
    renderMap();
    expect(String(webViewProps.injectedJavaScriptBeforeContentLoaded)).toContain('"lat":37.5045');
  });
});
