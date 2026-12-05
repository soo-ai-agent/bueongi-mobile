/**
 * @jest-environment jsdom
 */
import { buildKakaoMapHtml } from "../../../src/map/lib/kakaoMapHtml";
import { MapMarkerType } from "../../../src/common/enums/map";
import { MapWebViewMessageType } from "../../../src/map/enums/map";
import type { MapRenderPayload } from "../../../src/map/types/map";
import type { MapMarker } from "../../../src/common/types/map";
import type { LatLng } from "../../../src/common/types/types";

interface MapDocumentWindow {
  /** SDK 대역이라 실제 카카오 타입을 흉내 내지 않는다 — 문서가 쓰는 것만 채운다. */
  kakao: unknown;
  ReactNativeWebView: { postMessage: (message: string) => void };
  __update: (payload: MapRenderPayload) => void;
  __setOwlDirection: (degrees: number) => void;
  __setHeading: (degrees: number) => void;
  __zoomBy: (step: number) => void;
}

/** 문서가 실행되며 심는 값이라 jsdom 의 Window 타입에는 없다. */
function mapWindow(): MapDocumentWindow {
  return window as unknown as MapDocumentWindow;
}

interface FakeOverlay {
  content: HTMLElement;
  lat: number;
  lng: number;
  isAttached: boolean;
}

interface FakePolyline {
  points: FakeOverlay[];
  strokeStyle: string;
}

interface FakeMapHandle {
  setCenter: () => void;
  setLevel: (level: number) => void;
  getLevel: () => number;
  setBounds: () => void;
}

interface FakeOverlayHandle {
  setMap: (map: unknown) => void;
  setPosition: (position: FakeOverlay) => void;
}

interface FakePolylineHandle {
  setMap: () => void;
}

interface OpenLinkMessage {
  type: MapWebViewMessageType;
  url: string;
}

const overlays: FakeOverlay[] = [];
const polylines: FakePolyline[] = [];
const posted: string[] = [];
const currentLevel: number = 4;
let lastSetLevel: number = 0;

/** 카카오 SDK 대역 — 문서가 쓰는 것만 흉내 낸다(오버레이는 실제 DOM 에 붙여야 클릭을 볼 수 있다). */
function installFakeKakao(): void {
  overlays.length = 0;
  polylines.length = 0;
  function LatLng(this: Record<string, number>, lat: number, lng: number): void {
    this.lat = lat;
    this.lng = lng;
  }
  function FakeMap(): FakeMapHandle {
    return {
      setCenter: () => {},
      setLevel: (level: number) => {
        lastSetLevel = level;
      },
      getLevel: () => currentLevel,
      setBounds: () => {}
    };
  }
  function CustomOverlay(options: { position: FakeOverlay; content: HTMLElement }): FakeOverlayHandle {
    const overlay: FakeOverlay = {
      content: options.content, lat: options.position.lat, lng: options.position.lng,
      isAttached: false
    };
    overlays.push(overlay);
    return {
      setMap: (map: unknown) => {
        overlay.isAttached = map !== null;
        if (overlay.isAttached) {
          document.body.appendChild(overlay.content);
          return;
        }
        overlay.content.remove();
      },
      setPosition: (position: FakeOverlay) => {
        overlay.lat = position.lat;
        overlay.lng = position.lng;
      },
    };
  }
  function Polyline(options: { path: FakeOverlay[]; strokeStyle?: string }): FakePolylineHandle {
    polylines.push({ points: options.path, strokeStyle: options.strokeStyle ?? "solid" });
    return { setMap: () => {} };
  }
  mapWindow().kakao = {
    maps: {
      LatLng, Map: FakeMap, CustomOverlay, Polyline,
      LatLngBounds: function () {
        return { extend: () => {} };
      },
      event: { addListener: () => {} },
      load: (ready: () => void) => ready(),
    },
  };
}

function runMapDocument(): void {
  const html: string = buildKakaoMapHtml("test-key");
  const body: string = html.slice(html.indexOf("<body>") + 6, html.indexOf("<script src="));
  const scriptStart: number = html.lastIndexOf("<script>") + "<script>".length;
  const source: string = html.slice(scriptStart, html.lastIndexOf("</script>"));
  document.body.innerHTML = body;
  installFakeKakao();
  posted.length = 0;
  mapWindow().ReactNativeWebView = {
    postMessage: (message: string) => posted.push(message),
  };
  new Function(source)();
}

const HERE: LatLng = { lat: 37.4981, lng: 127.0276 };

function payloadWithMe(overrides: Partial<MapRenderPayload> = {}): MapRenderPayload {
  return {
    center: HERE, level: 3, moving: true, showHeading: true, path: [], poiCardTop: 0,
    fitBottom: 0, fitTop: 0, bubbleTitle: "", bubbleText: "",
    markers: [{ type: MapMarkerType.CURRENT_LOCATION, ...HERE }],
    ...overrides,
  };
}

/** jsdom 은 레이아웃을 하지 않아 화면 크기를 직접 정해 준다(0 = 레이아웃 전 상황). */
function setViewport(width: number, height: number): void {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: height, configurable: true });
}

beforeEach(() => {
  setViewport(1024, 768);
  runMapDocument();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("부엉이 마커", () => {
  it("갱신을 되풀이해도 같은 요소를 쓴다 — 다시 만들면 날갯짓이 0 프레임부터 다시 시작한다", () => {
    mapWindow().__update(payloadWithMe());
    const first: Element | null = document.querySelector(".owl-wrap");

    mapWindow().__update(payloadWithMe({ center: { lat: 37.4982, lng: 127.0277 } }));

    expect(document.querySelectorAll(".owl-wrap")).toHaveLength(1);
    expect(document.querySelector(".owl-wrap")).toBe(first);
  });

  it("방향 삼각형은 요소를 다시 만들지 않고 각도만 돌린다", () => {
    mapWindow().__update(payloadWithMe());
    const wrap: Element | null = document.querySelector(".owl-wrap");

    mapWindow().__setOwlDirection(90);

    expect(document.querySelector(".owl-wrap")).toBe(wrap);
    expect(document.querySelector<HTMLElement>(".owl-dir")?.style.transform).toBe("rotate(90deg)");
  });

  it("이동 중일 때만 날개를 편다", () => {
    mapWindow().__update(payloadWithMe({ moving: false }));
    expect(document.querySelector(".owl-wrap")?.className).not.toContain("moving");

    mapWindow().__update(payloadWithMe({ moving: true }));
    expect(document.querySelector(".owl-wrap")?.className).toContain("moving");
  });
});

describe("휴대폰 방향으로 지도 돌리기", () => {
  function mapLayer(): HTMLElement {
    const layer: HTMLElement | null = document.getElementById("map");
    if (!layer) {
      throw new Error("지도 레이어 없음");
    }
    return layer;
  }

  it("지도 레이어가 화면 대각선만큼 크다 — 화면 크기면 돌릴 때 모서리가 빈다", () => {
    const side: number = Number.parseInt(mapLayer().style.width, 10);

    expect(side).toBeGreaterThanOrEqual(Math.hypot(window.innerWidth, window.innerHeight));
    expect(mapLayer().style.height).toBe(mapLayer().style.width);
  });

  it("화면 크기를 아직 모를 때는 크기를 건드리지 않는다 — 0 을 넣으면 지도가 통째로 사라진다", () => {
    // jsdom 은 레이아웃이 없어 offsetWidth 가 늘 0 이다 — 실기기처럼 CSS 기본 크기가 잡힌 상태를 만든다.
    jest.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1372);
    setViewport(0, 0);

    runMapDocument();

    expect(mapLayer().style.width).toBe("");
  });

  it("크기를 CSS 로도 보장한다 — JS 가 못 재는 순간에도 0 이 되면 안 된다", () => {
    expect(buildKakaoMapHtml("test-key")).toContain("width:150vmax;height:150vmax");
  });

  it("돌려도 가운데 정렬을 잃지 않는다 — translate 를 지우면 지도가 화면 밖으로 밀린다", () => {
    mapWindow().__setHeading(90);

    expect(mapLayer().style.transform).toContain("translate(-50%,-50%)");
    expect(mapLayer().style.transform).toContain("rotate(-90deg)");
  });
});

describe("경로 선", () => {
  const PATH: LatLng[] = [
    { lat: 37.4990, lng: 127.0280 }, { lat: 37.5010, lng: 127.0285 },
    { lat: 37.5030, lng: 127.0290 }, { lat: 37.5050, lng: 127.0295 }
  ];

  it("서 있는 자리와 경로 첫 점을 점선으로 잇는다", () => {
    mapWindow().__update(payloadWithMe({ path: PATH }));

    const dashed: FakePolyline[] = polylines.filter((line) => line.strokeStyle === "shortdash");
    expect(dashed).toHaveLength(1);
    expect(dashed[0].points).toHaveLength(2);
  });

  it("선 끝과 도착지도 점선으로 잇는다", () => {
    mapWindow().__update(
      payloadWithMe({
        path: PATH,
        markers: [
          { type: MapMarkerType.CURRENT_LOCATION, ...HERE },
          { type: MapMarkerType.END, lat: 37.5070, lng: 127.0310 }
        ]
      }),
    );

    expect(polylines.filter((line) => line.strokeStyle === "shortdash")).toHaveLength(2);
  });

  it("붙어 있으면 점선을 그리지 않는다 — 선이 겹쳐 지저분해진다", () => {
    mapWindow().__update(
      payloadWithMe({ path: [HERE, { lat: 37.5050, lng: 127.0295 }], markers: [
        { type: MapMarkerType.CURRENT_LOCATION, ...HERE }
      ] }),
    );

    expect(polylines.filter((line) => line.strokeStyle === "shortdash")).toHaveLength(0);
  });

  it("화살표가 선보다 좁다 — 선 밖으로 삐져나오면 안 된다", () => {
    const html: string = buildKakaoMapHtml("test-key");
    const halfWidth: number = Number(/\.path-arrow\{[^}]*border-left:(\d+)px/.exec(html)?.[1]);
    const strokes: number[] = [...html.matchAll(/strokeWeight: (\d+)/g)].map((m) => Number(m[1]));

    expect(halfWidth * 2).toBeLessThan(Math.max(...strokes));
  });

  it("긴 경로에서도 끝까지 화살표가 간다 — 상한에 걸려 앞부분에만 몰리면 안 된다", () => {
    // 0.0009° ≈ 100m 씩 200점 = 약 20km.
    const long: { lat: number; lng: number }[] = [];
    for (let i: number = 0; i < 200; i += 1) {
      long.push({ lat: 37.4000 + i * 0.0009, lng: 127.0280 });
    }

    mapWindow().__update(payloadWithMe({ path: long }));

    const arrows: FakeOverlay[] = overlays.filter((overlay) => overlay.content.className === "path-arrow");
    const lastArrowLat: number = arrows[arrows.length - 1].lat;
    const routeSpan: number = long[long.length - 1].lat - long[0].lat;
    expect(lastArrowLat).toBeGreaterThan(long[0].lat + routeSpan * 0.8);
  });

  it("진행 방향 화살표를 촘촘히 놓는다", () => {
    // 30m 씩 21점 = 약 600m. 60m 보다 성기게 놓으면 10개를 못 채운다.
    const dense: { lat: number; lng: number }[] = [];
    for (let i: number = 0; i < 21; i += 1) {
      dense.push({ lat: 37.4990 + i * 0.00027, lng: 127.0280 });
    }

    mapWindow().__update(payloadWithMe({ path: dense }));

    const arrows: FakeOverlay[] = overlays.filter((overlay) => overlay.content.className === "path-arrow");
    expect(arrows.length).toBeGreaterThanOrEqual(10);
  });

  it("화살표는 경로가 나아가는 쪽을 가리킨다", () => {
    const eastward: { lat: number; lng: number }[] = [];
    for (let i: number = 0; i < 21; i += 1) {
      eastward.push({ lat: 37.4990, lng: 127.0280 + i * 0.00034 });
    }

    mapWindow().__update(payloadWithMe({ path: eastward }));

    const arrows: FakeOverlay[] = overlays.filter(
      (overlay) => overlay.content.className === "path-arrow",
    );
    expect(arrows[0].content.style.transform).toBe("rotate(90deg)");
  });
});

describe("부엉이 방향 삼각형", () => {
  function appliedAngle(): number {
    const rotated: RegExpExecArray | null = /rotate\((-?[\d.]+)deg\)/.exec(
      document.querySelector<HTMLElement>(".owl-dir")?.style.transform ?? "",
    );
    return Number(rotated?.[1]);
  }

  it("가까운 쪽으로만 돈다 — 350°에서 10°로 갈 때 뒤로 340° 를 되돌면 안 된다", () => {
    mapWindow().__update(payloadWithMe());

    mapWindow().__setOwlDirection(350);
    const before: number = appliedAngle();
    mapWindow().__setOwlDirection(10);

    expect(Math.abs(appliedAngle() - before)).toBe(20);
  });
});

describe("지도를 돌릴 때", () => {
  it("부엉이와 말풍선은 서 있는다 — 지도가 돈 만큼 되돌린다", () => {
    mapWindow().__update(payloadWithMe());

    mapWindow().__setHeading(90);

    expect(document.querySelector<HTMLElement>(".owl-body")?.style.transform).toBe("rotate(90deg)");
  });
});

describe("확대·축소", () => {
  it("확대는 배율 숫자를 낮춘다 — 카카오는 숫자가 작을수록 크게 보인다", () => {
    mapWindow().__update(payloadWithMe({ level: 4 }));

    mapWindow().__zoomBy(1);

    expect(lastSetLevel).toBe(3);
  });

  it("축소는 배율 숫자를 높인다", () => {
    mapWindow().__update(payloadWithMe({ level: 4 }));

    mapWindow().__zoomBy(-1);

    expect(lastSetLevel).toBe(5);
  });
});

describe("안심시설 팝업", () => {
  const SAFEHOUSE: MapMarker = {
    type: MapMarkerType.SAFEHOUSE, lat: 37.4982, lng: 127.0277, name: "GS25 강남점",
    address: "서울특별시 강남구 테헤란로 1", phone: "02-123-4567",
  };

  function openSafehousePopup(): void {
    mapWindow().__update(payloadWithMe({ markers: [SAFEHOUSE] }));
    const marker: HTMLElement = overlays[overlays.length - 1].content;
    marker.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  }

  it("시설을 누르면 용도·전화·지도 링크를 채워 보여 준다", () => {
    mapWindow().__update(payloadWithMe({ markers: [{ ...SAFEHOUSE, purpose: "편의점" }] }));
    overlays[overlays.length - 1].content.dispatchEvent(
      new window.MouseEvent("click", { bubbles: true }),
    );

    const purpose: HTMLElement | null = document.querySelector<HTMLElement>("#poi-purpose");
    expect(purpose?.textContent).toBe("편의점");
    expect(purpose?.style.display).toBe("block");
    expect(document.querySelector<HTMLElement>("#poi-phone")?.textContent).toBe("전화 02-123-4567");
    expect(document.querySelector<HTMLElement>("#poi-map-link")?.style.display).toBe("inline-flex");
  });

  it("지도 링크는 지역과 이름으로 카카오맵을 열도록 RN 에 올려보낸다", () => {
    openSafehousePopup();
    posted.length = 0;

    document.querySelector<HTMLElement>("#poi-map-link")?.click();

    const message: OpenLinkMessage = JSON.parse(posted[posted.length - 1]);
    expect(message.type).toBe(MapWebViewMessageType.OPEN_LINK);
    expect(decodeURIComponent(message.url)).toBe(
      "https://map.kakao.com/?q=서울특별시 강남구 GS25 강남점",
    );
  });

  it("전화도 같은 창구로 넘긴다 — WebView 안에서 tel: 을 열면 지도 문서가 대체된다", () => {
    openSafehousePopup();
    posted.length = 0;

    document.querySelector<HTMLElement>("#poi-phone")?.click();

    const message: OpenLinkMessage = JSON.parse(posted[posted.length - 1]);
    expect(message.type).toBe(MapWebViewMessageType.OPEN_LINK);
    expect(message.url).toBe("tel:021234567");
  });

  it("찾아갈 곳이 아닌 시설(CCTV)에는 지도 링크를 주지 않는다", () => {
    mapWindow().__update(
      payloadWithMe({
        markers: [{ type: MapMarkerType.CCTV, lat: 37.4982, lng: 127.0277, name: "강남구청" }],
      }),
    );
    overlays[overlays.length - 1].content.dispatchEvent(
      new window.MouseEvent("click", { bubbles: true }),
    );

    expect(document.querySelector<HTMLElement>("#poi-map-link")?.style.display).toBe("none");
  });
});
