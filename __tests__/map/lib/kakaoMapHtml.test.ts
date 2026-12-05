/**
 * @jest-environment jsdom
 */
import { buildKakaoMapHtml } from "../../../src/map/lib/kakaoMapHtml";
import { MapMarkerType } from "../../../src/common/enums/map";
import { positionMarker } from "../../../src/common/lib/mapMarker";
import { parseMapMessage } from "../../../src/map/lib/mapWebViewMessage";
import { MapWebViewMessageType } from "../../../src/map/enums/map";
import type { MapRenderPayload, MapWebViewMessage } from "../../../src/map/types/map";
import type { MapMarker } from "../../../src/common/types/map";
import type { LatLng } from "../../../src/common/types/types";

declare global {
  interface Window {
    kakao: unknown;
    ReactNativeWebView: { postMessage: (message: string) => void };
    __update: (payload: MapRenderPayload) => void;
    __setOwlDirection: (degrees: number) => void;
    __setHeading: (degrees: number) => void;
    __zoomBy: (zoomInSteps: number) => void;
    __centerOn: (point: LatLng) => void;
  }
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
  setCenter: (center: LatLng) => void;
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

const overlays: FakeOverlay[] = [];
const polylines: FakePolyline[] = [];
const posted: string[] = [];
const centeredOn: LatLng[] = [];
const mapListeners: Map<string, () => void> = new Map<string, () => void>();
let currentLevel: number = 0;
let lastSetLevel: number = 0;
let fitCount: number = 0;

function changeLevelLikeKakao(level: number): void {
  if (level === currentLevel) {
    return;
  }
  mapListeners.get("zoom_start")?.();
  currentLevel = level;
}

function installFakeKakao(): void {
  overlays.length = 0;
  polylines.length = 0;
  function LatLng(this: Record<string, number>, lat: number, lng: number): void {
    this.lat = lat;
    this.lng = lng;
  }
  centeredOn.length = 0;
  mapListeners.clear();
  fitCount = 0;
  lastSetLevel = 0;
  function FakeMap(_container: HTMLElement, options: { level: number }): FakeMapHandle {
    currentLevel = options.level;
    return {
      setCenter: (center: LatLng) => {
        centeredOn.push(center);
      },
      setLevel: (level: number) => {
        lastSetLevel = level;
        changeLevelLikeKakao(level);
      },
      getLevel: () => currentLevel,
      setBounds: () => {
        fitCount += 1;
      }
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
  window.kakao = {
    maps: {
      LatLng, Map: FakeMap, CustomOverlay, Polyline,
      LatLngBounds: function () {
        return { extend: () => {} };
      },
      event: {
        addListener: (_target: FakeMapHandle, eventName: string, listener: () => void) => {
          mapListeners.set(eventName, listener);
        },
      },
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
  window.ReactNativeWebView = {
    postMessage: (message: string) => posted.push(message),
  };
  new Function(source)();
}

const HERE: LatLng = { lat: 37.4981, lng: 127.0276 };

function payloadWithMe(overrides: Partial<MapRenderPayload> = {}): MapRenderPayload {
  return {
    center: HERE, level: 3, isCurrentLocationMoving: true, shouldShowHeadingIndicator: true, path: [],
    markerCardTopInset: 0, fitPathBottomInset: 0, currentLocationBubbleTitle: "", currentLocationBubbleText: "",
    markers: [positionMarker(MapMarkerType.CURRENT_LOCATION, HERE)],
    ...overrides,
  };
}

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
    window.__update(payloadWithMe());
    const first: Element | null = document.querySelector(".owl-wrap");

    window.__update(payloadWithMe({ center: { lat: 37.4982, lng: 127.0277 } }));

    expect(document.querySelectorAll(".owl-wrap")).toHaveLength(1);
    expect(document.querySelector(".owl-wrap")).toBe(first);
  });

  it("방향 삼각형은 요소를 다시 만들지 않고 각도만 돌린다", () => {
    window.__update(payloadWithMe());
    const wrap: Element | null = document.querySelector(".owl-wrap");

    window.__setOwlDirection(90);

    expect(document.querySelector(".owl-wrap")).toBe(wrap);
    expect(document.querySelector<HTMLElement>(".owl-dir")?.style.transform).toBe("rotate(90deg)");
  });

  it("이동 중일 때만 날개를 편다", () => {
    window.__update(payloadWithMe({ isCurrentLocationMoving: false }));
    expect(document.querySelector(".owl-wrap")?.className).not.toContain("moving");

    window.__update(payloadWithMe({ isCurrentLocationMoving: true }));
    expect(document.querySelector(".owl-wrap")?.className).toContain("moving");
  });
});

describe("휴대폰 방향으로 지도 돌리기", () => {
  const LAYER_SIDE_FROM_CSS_ON_DEVICE: number = 1372;
  const UNKNOWN_VIEWPORT_SIDE: number = 0;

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
    jest.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(LAYER_SIDE_FROM_CSS_ON_DEVICE);
    setViewport(UNKNOWN_VIEWPORT_SIDE, UNKNOWN_VIEWPORT_SIDE);

    runMapDocument();

    expect(mapLayer().style.width).toBe("");
  });

  it("크기를 CSS 로도 보장한다 — JS 가 못 재는 순간에도 0 이 되면 안 된다", () => {
    expect(buildKakaoMapHtml("test-key")).toContain("width:150vmax;height:150vmax");
  });

  it("돌려도 가운데 정렬을 잃지 않는다 — translate 를 지우면 지도가 화면 밖으로 밀린다", () => {
    window.__setHeading(90);

    expect(mapLayer().style.transform).toContain("translate(-50%,-50%)");
    expect(mapLayer().style.transform).toContain("rotate(-90deg)");
  });
});

describe("경로 선", () => {
  const PATH: LatLng[] = [
    { lat: 37.4990, lng: 127.0280 }, { lat: 37.5010, lng: 127.0285 },
    { lat: 37.5030, lng: 127.0290 }, { lat: 37.5050, lng: 127.0295 }
  ];
  const ABOUT_100M_IN_LAT_DEGREES: number = 0.0009;
  const POINTS_FOR_ABOUT_20KM: number = 200;
  const ABOUT_30M_IN_LAT_DEGREES: number = 0.00027;
  const POINTS_FOR_ABOUT_600M: number = 21;

  it("서 있는 자리와 경로 첫 점을 점선으로 잇는다", () => {
    window.__update(payloadWithMe({ path: PATH }));

    const dashed: FakePolyline[] = polylines.filter((line) => line.strokeStyle === "shortdash");
    expect(dashed).toHaveLength(1);
    expect(dashed[0].points).toHaveLength(2);
  });

  it("선 끝과 도착지도 점선으로 잇는다", () => {
    window.__update(
      payloadWithMe({
        path: PATH,
        markers: [
          positionMarker(MapMarkerType.CURRENT_LOCATION, HERE),
          positionMarker(MapMarkerType.END, { lat: 37.5070, lng: 127.0310 })
        ]
      }),
    );

    expect(polylines.filter((line) => line.strokeStyle === "shortdash")).toHaveLength(2);
  });

  it("붙어 있으면 점선을 그리지 않는다 — 선이 겹쳐 지저분해진다", () => {
    window.__update(
      payloadWithMe({ path: [HERE, { lat: 37.5050, lng: 127.0295 }], markers: [
        positionMarker(MapMarkerType.CURRENT_LOCATION, HERE)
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
    const long: { lat: number; lng: number }[] = [];
    for (let i: number = 0; i < POINTS_FOR_ABOUT_20KM; i += 1) {
      long.push({ lat: 37.4000 + i * ABOUT_100M_IN_LAT_DEGREES, lng: 127.0280 });
    }

    window.__update(payloadWithMe({ path: long }));

    const arrows: FakeOverlay[] = overlays.filter((overlay) => overlay.content.className === "path-arrow");
    const lastArrowLat: number = arrows[arrows.length - 1].lat;
    const routeSpan: number = long[long.length - 1].lat - long[0].lat;
    expect(lastArrowLat).toBeGreaterThan(long[0].lat + routeSpan * 0.8);
  });

  it("진행 방향 화살표를 촘촘히 놓는다 — 약 600m 경로에 60m 보다 성기게 놓으면 10개를 못 채운다", () => {
    const dense: { lat: number; lng: number }[] = [];
    for (let i: number = 0; i < POINTS_FOR_ABOUT_600M; i += 1) {
      dense.push({ lat: 37.4990 + i * ABOUT_30M_IN_LAT_DEGREES, lng: 127.0280 });
    }

    window.__update(payloadWithMe({ path: dense }));

    const arrows: FakeOverlay[] = overlays.filter((overlay) => overlay.content.className === "path-arrow");
    expect(arrows.length).toBeGreaterThanOrEqual(10);
  });

  it("화살표는 경로가 나아가는 쪽을 가리킨다", () => {
    const eastward: { lat: number; lng: number }[] = [];
    for (let i: number = 0; i < 21; i += 1) {
      eastward.push({ lat: 37.4990, lng: 127.0280 + i * 0.00034 });
    }

    window.__update(payloadWithMe({ path: eastward }));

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
    window.__update(payloadWithMe());

    window.__setOwlDirection(350);
    const before: number = appliedAngle();
    window.__setOwlDirection(10);

    expect(Math.abs(appliedAngle() - before)).toBe(20);
  });
});

describe("지도를 돌릴 때", () => {
  it("부엉이와 말풍선은 서 있는다 — 지도가 돈 만큼 되돌린다", () => {
    window.__update(payloadWithMe());

    window.__setHeading(90);

    expect(document.querySelector<HTMLElement>(".owl-body")?.style.transform).toBe("rotate(90deg)");
  });
});

describe("확대·축소", () => {
  it("확대는 배율 숫자를 낮춘다 — 카카오는 숫자가 작을수록 크게 보인다", () => {
    window.__update(payloadWithMe({ level: 4 }));

    window.__zoomBy(1);

    expect(lastSetLevel).toBe(3);
  });

  it("축소는 배율 숫자를 높인다", () => {
    window.__update(payloadWithMe({ level: 4 }));

    window.__zoomBy(-1);

    expect(lastSetLevel).toBe(5);
  });
});

describe("현재 위치 따라가기", () => {
  const MOVED: LatLng = { lat: 37.4991, lng: 127.0286 };

  function pinchZoomTo(level: number): void {
    changeLevelLikeKakao(level);
  }

  it("확대 버튼을 눌러도 계속 따라간다 — 버튼 확대를 손 확대로 보면 지도가 현재 위치를 놓친다", () => {
    window.__update(payloadWithMe());

    window.__zoomBy(1);
    window.__update(payloadWithMe({ center: MOVED }));

    expect(centeredOn[centeredOn.length - 1]).toEqual(MOVED);
  });

  it("손으로 확대하면 따라가기를 멈춘다", () => {
    window.__update(payloadWithMe());
    const centeredCountBeforePinch: number = centeredOn.length;

    pinchZoomTo(1);
    window.__update(payloadWithMe({ center: MOVED }));

    expect(centeredOn).toHaveLength(centeredCountBeforePinch);
  });

  it("손으로 맞춘 배율은 '현재 위치로' 를 눌러도 그대로다", () => {
    window.__update(payloadWithMe({ level: 3 }));
    pinchZoomTo(1);

    window.__centerOn(HERE);
    window.__update(payloadWithMe({ level: 3, center: MOVED }));

    expect(currentLevel).toBe(1);
    expect(centeredOn[centeredOn.length - 1]).toEqual(MOVED);
  });

  it("화면이 배율을 바꾸면 그 배율로 맞추고 계속 따라간다", () => {
    window.__update(payloadWithMe({ level: 3 }));

    window.__update(payloadWithMe({ level: 5 }));
    window.__update(payloadWithMe({ level: 5, center: MOVED }));

    expect(currentLevel).toBe(5);
    expect(centeredOn[centeredOn.length - 1]).toEqual(MOVED);
  });
});

describe("경로 전체 보기", () => {
  const ROUTE: LatLng[] = [{ lat: 37.4990, lng: 127.0280 }, { lat: 37.5050, lng: 127.0295 }];
  const SHEET_HEIGHT: number = 240;

  it("현재 위치만 바뀌면 다시 맞추지 않는다 — 다시 맞추면 사용자가 옮기고 확대한 지도가 되돌아간다", () => {
    window.__update(payloadWithMe({ path: ROUTE, fitPathBottomInset: SHEET_HEIGHT }));

    window.__update(payloadWithMe({
      path: ROUTE, fitPathBottomInset: SHEET_HEIGHT,
      markers: [positionMarker(MapMarkerType.CURRENT_LOCATION, { lat: 37.4995, lng: 127.0281 })],
    }));

    expect(fitCount).toBe(1);
  });

  it("경로가 바뀌면 다시 맞춘다", () => {
    window.__update(payloadWithMe({ path: ROUTE, fitPathBottomInset: SHEET_HEIGHT }));

    window.__update(payloadWithMe({
      path: [ROUTE[0], { lat: 37.5080, lng: 127.0320 }], fitPathBottomInset: SHEET_HEIGHT,
    }));

    expect(fitCount).toBe(2);
  });
});

describe("안심시설 팝업", () => {
  const SAFEHOUSE: MapMarker = {
    type: MapMarkerType.SAFEHOUSE, lat: 37.4982, lng: 127.0277, name: "GS25 강남점", purpose: "", cameraCount: 0,
    address: "서울특별시 강남구 테헤란로 1", phone: "02-123-4567",
  };

  function lastOpenedLinkUrl(): string {
    const message: MapWebViewMessage = parseMapMessage(posted[posted.length - 1]);
    if (message.type !== MapWebViewMessageType.OPEN_LINK) {
      throw new Error("링크 열기 메시지가 아님");
    }
    return message.url;
  }

  function openSafehousePopup(): void {
    window.__update(payloadWithMe({ markers: [SAFEHOUSE] }));
    const marker: HTMLElement = overlays[overlays.length - 1].content;
    marker.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  }

  it("시설을 누르면 용도·전화·지도 링크를 채워 보여 준다", () => {
    window.__update(payloadWithMe({ markers: [{ ...SAFEHOUSE, purpose: "편의점" }] }));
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

    expect(decodeURIComponent(lastOpenedLinkUrl())).toBe(
      "https://map.kakao.com/?q=서울특별시 강남구 GS25 강남점",
    );
  });

  it("전화도 같은 창구로 넘긴다 — WebView 안에서 tel: 을 열면 지도 문서가 대체된다", () => {
    openSafehousePopup();
    posted.length = 0;

    document.querySelector<HTMLElement>("#poi-phone")?.click();

    expect(lastOpenedLinkUrl()).toBe("tel:021234567");
  });

  it("찾아갈 곳이 아닌 시설(CCTV)에는 지도 링크를 주지 않는다", () => {
    window.__update(
      payloadWithMe({
        markers: [{ ...positionMarker(MapMarkerType.CCTV, { lat: 37.4982, lng: 127.0277 }), name: "강남구청" }],
      }),
    );
    overlays[overlays.length - 1].content.dispatchEvent(
      new window.MouseEvent("click", { bubbles: true }),
    );

    expect(document.querySelector<HTMLElement>("#poi-map-link")?.style.display).toBe("none");
  });
});
