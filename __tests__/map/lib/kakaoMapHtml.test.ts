/**
 * @jest-environment jsdom
 */
import { makeKakaoMapHtml } from "../../../src/map/lib/kakaoMapHtml";
import { MapMarkerType } from "../../../src/common/enums/map";
import { makePositionMarker } from "../../../src/common/lib/mapMarker";
import { readMapMessage } from "../../../src/map/lib/mapWebViewMessage";
import { MapWebViewMessageType, MarkerCardLabel, NO_MARKER_FOCUS } from "../../../src/map/enums/map";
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
  getCenter: () => FakeCenter;
  panTo: (center: LatLng) => void;
}

interface FakeCenter {
  getLat: () => number;
  getLng: () => number;
}

interface FakeAddressResult {
  road_address: { address_name: string } | null;
  address: { address_name: string } | null;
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
const pannedTo: LatLng[] = [];
const geocoded: LatLng[] = [];
let mapCenter: LatLng = { lat: 0, lng: 0 };
let addressResults: FakeAddressResult[] = [];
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
  pannedTo.length = 0;
  geocoded.length = 0;
  addressResults = [{ road_address: { address_name: "서울 강남구 테헤란로 1" }, address: { address_name: "역삼동 1" } }];
  function FakeMap(_container: HTMLElement, options: { level: number; center: LatLng }): FakeMapHandle {
    currentLevel = options.level;
    mapCenter = { lat: options.center.lat, lng: options.center.lng };
    return {
      setCenter: (center: LatLng) => {
        centeredOn.push(center);
        mapCenter = { lat: center.lat, lng: center.lng };
      },
      getCenter: () => ({ getLat: () => mapCenter.lat, getLng: () => mapCenter.lng }),
      panTo: (center: LatLng) => {
        pannedTo.push(center);
        mapCenter = { lat: center.lat, lng: center.lng };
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
      services: {
        Status: { OK: "OK" },
        Geocoder: function () {
          return {
            coord2Address: (lng: number, lat: number, done: (result: FakeAddressResult[], status: string) => void) => {
              geocoded.push({ lat, lng });
              done(addressResults, addressResults.length > 0 ? "OK" : "ZERO_RESULT");
            },
          };
        },
      },
    },
  };
}

function runMapDocument(): void {
  const html: string = makeKakaoMapHtml("test-key");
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
    markerCardTopInset: 0, markerCardBottomInset: 0, isMarkerCardDocked: false, fitPathBottomInset: 0,
    currentLocationBubbleTitle: "", currentLocationBubbleText: "", alternativeRoutes: [], selectedRouteLabel: "",
    isCenterPickEnabled: false, isPositionAddressEnabled: false, focusedMarkerType: NO_MARKER_FOCUS,
    markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, HERE)],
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
    expect(makeKakaoMapHtml("test-key")).toContain("width:150vmax;height:150vmax");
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

    const dashed: FakePolyline[] = polylines.filter((line: FakePolyline) => line.strokeStyle === "shortdash");
    expect(dashed).toHaveLength(1);
    expect(dashed[0].points).toHaveLength(2);
  });

  it("선 끝과 도착지도 점선으로 잇는다", () => {
    window.__update(
      payloadWithMe({
        path: PATH,
        markers: [
          makePositionMarker(MapMarkerType.CURRENT_LOCATION, HERE),
          makePositionMarker(MapMarkerType.END, { lat: 37.5070, lng: 127.0310 })
        ]
      }),
    );

    expect(polylines.filter((line: FakePolyline) => line.strokeStyle === "shortdash")).toHaveLength(2);
  });

  it("붙어 있으면 점선을 그리지 않는다 — 선이 겹쳐 지저분해진다", () => {
    window.__update(
      payloadWithMe({ path: [HERE, { lat: 37.5050, lng: 127.0295 }], markers: [
        makePositionMarker(MapMarkerType.CURRENT_LOCATION, HERE)
      ] }),
    );

    expect(polylines.filter((line: FakePolyline) => line.strokeStyle === "shortdash")).toHaveLength(0);
  });

  it("화살표가 선보다 좁다 — 선 밖으로 삐져나오면 안 된다", () => {
    const html: string = makeKakaoMapHtml("test-key");
    const halfWidth: number = Number(/\.path-arrow\{[^}]*border-left:(\d+)px/.exec(html)?.[1]);
    const strokes: number[] = [...html.matchAll(/drawLine\(ahead, (\d+)/g)].map((m: RegExpExecArray) => Number(m[1]));

    expect(halfWidth * 2).toBeLessThan(Math.max(...strokes));
  });

  it("긴 경로에서도 끝까지 화살표가 간다 — 상한에 걸려 앞부분에만 몰리면 안 된다", () => {
    const long: { lat: number; lng: number }[] = [];
    for (let index: number = 0; index < POINTS_FOR_ABOUT_20KM; index += 1) {
      long.push({ lat: 37.4000 + index * ABOUT_100M_IN_LAT_DEGREES, lng: 127.0280 });
    }

    window.__update(payloadWithMe({ path: long }));

    const arrows: FakeOverlay[] = overlays.filter((overlay: FakeOverlay) => overlay.content.className === "path-arrow");
    const lastArrowLat: number = arrows[arrows.length - 1].lat;
    const routeSpan: number = long[long.length - 1].lat - long[0].lat;
    expect(lastArrowLat).toBeGreaterThan(long[0].lat + routeSpan * 0.8);
  });

  it("진행 방향 화살표를 촘촘히 놓는다 — 약 600m 경로에 60m 보다 성기게 놓으면 10개를 못 채운다", () => {
    const dense: { lat: number; lng: number }[] = [];
    for (let index: number = 0; index < POINTS_FOR_ABOUT_600M; index += 1) {
      dense.push({ lat: 37.4990 + index * ABOUT_30M_IN_LAT_DEGREES, lng: 127.0280 });
    }

    window.__update(payloadWithMe({ path: dense }));

    const arrows: FakeOverlay[] = overlays.filter((overlay: FakeOverlay) => overlay.content.className === "path-arrow");
    expect(arrows.length).toBeGreaterThanOrEqual(10);
  });

  it("화살표는 경로가 나아가는 쪽을 가리킨다", () => {
    const eastward: { lat: number; lng: number }[] = [];
    for (let index: number = 0; index < 21; index += 1) {
      eastward.push({ lat: 37.4990, lng: 127.0280 + index * 0.00034 });
    }

    window.__update(payloadWithMe({ path: eastward }));

    const arrows: FakeOverlay[] = overlays.filter(
      (overlay: FakeOverlay) => overlay.content.className === "path-arrow",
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
      markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, { lat: 37.4995, lng: 127.0281 })],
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

describe("경로 위 진행", () => {
  const STRAIGHT: LatLng[] = [
    { lat: 37.4990, lng: 127.0280 }, { lat: 37.5010, lng: 127.0280 }, { lat: 37.5030, lng: 127.0280 }
  ];
  const HALFWAY: LatLng = { lat: 37.5010, lng: 127.0280 };

  it("지나온 길은 점선으로, 남은 길은 테두리 선과 노란 선으로 그린다", () => {
    window.__update(payloadWithMe({
      path: STRAIGHT, markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, HALFWAY)],
    }));

    expect(polylines.filter((line: FakePolyline) => line.strokeStyle === "shortdot")).toHaveLength(1);
    expect(polylines.filter((line: FakePolyline) => line.strokeStyle === "solid")).toHaveLength(2);
    expect(polylines.filter((line: FakePolyline) => line.strokeStyle === "shortdash")).toHaveLength(0);
  });

  it("출발점에 서 있으면 지나온 길을 그리지 않는다", () => {
    window.__update(payloadWithMe({
      path: STRAIGHT, markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, STRAIGHT[0])],
    }));

    expect(polylines.filter((line: FakePolyline) => line.strokeStyle === "shortdot")).toHaveLength(0);
  });
});

describe("지도 바탕", () => {
  it("타일 그림에만 어둡게 하는 필터를 건다 — 마커와 부엉이는 제 색으로 보여야 한다", () => {
    const html: string = makeKakaoMapHtml("test-key");

    expect(html).toContain('#map img[src*="daumcdn"]:not([src*="mapjsapi"]){filter:');
    expect(html).not.toMatch(/#map\{[^}]*filter:/);
  });
});

describe("안심시설 카드", () => {
  const STORE: MapMarker = {
    type: MapMarkerType.STORE, lat: 37.4990, lng: 127.0276, name: "GS25 강남점", purpose: "", cameraCount: 0,
    address: "서울특별시 강남구 테헤란로 1", phone: "02-123-4567",
  };
  const CCTV: MapMarker = {
    ...makePositionMarker(MapMarkerType.CCTV, { lat: 37.4990, lng: 127.0276 }), name: "강남구청",
  };
  const ME: MapMarker = makePositionMarker(MapMarkerType.CURRENT_LOCATION, HERE);

  function element(selector: string): HTMLElement {
    const found: HTMLElement | null = document.querySelector<HTMLElement>(selector);
    if (!found) {
      throw new Error(`${selector} 없음`);
    }
    return found;
  }

  function tapLastMarker(): void {
    element(".spot").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  }

  it("찾아갈 수 있는 시설은 이름·주소 표와 길안내 버튼을 보여 준다", () => {
    window.__update(payloadWithMe({ markers: [ME, STORE] }));
    tapLastMarker();

    expect(element("#poi-card").className).toContain("visible");
    expect(element("#poi-facts").style.display).toBe("flex");
    expect(element("#poi-name").textContent).toBe("GS25 강남점");
    expect(element("#poi-address").textContent).toBe("서울특별시 강남구 테헤란로 1");
    expect(element("#poi-go").style.display).toBe("flex");
    expect(element("#poi-note").textContent).toBe(MarkerCardLabel.SOURCE_NOTE);
  });

  it("찾아갈 곳이 아닌 시설(CCTV)에는 표와 길안내 버튼을 주지 않는다", () => {
    window.__update(payloadWithMe({ markers: [ME, CCTV] }));
    tapLastMarker();

    expect(element("#poi-facts").style.display).toBe("none");
    expect(element("#poi-go").style.display).toBe("none");
  });

  it("내 위치에서 얼마나 떨어졌는지 10m 단위로 알려 준다", () => {
    window.__update(payloadWithMe({ markers: [ME, STORE] }));
    tapLastMarker();

    expect(element("#poi-meta").textContent).toBe("내 위치에서 100m");
  });

  it("경로를 걷는 중이면 앞에 남은 거리나 지나온 길이라고 알려 준다", () => {
    const path: LatLng[] = [{ lat: 37.4972, lng: 127.0276 }, HERE, { lat: 37.5008, lng: 127.0276 }];
    window.__update(payloadWithMe({ path, markers: [ME, STORE] }));
    tapLastMarker();
    expect(element("#poi-meta").textContent).toBe("경로 옆 · 약 100m 앞");

    window.__update(payloadWithMe({
      path, markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, { lat: 37.5000, lng: 127.0276 }), STORE],
    }));
    expect(element("#poi-meta").textContent).toBe(MarkerCardLabel.PASSED);
  });

  it("길안내 버튼은 그 시설의 이름·주소·좌표를 RN 에 올려보낸다", () => {
    window.__update(payloadWithMe({ markers: [ME, STORE] }));
    tapLastMarker();
    posted.length = 0;

    element("#poi-go").click();

    const message: MapWebViewMessage = readMapMessage(posted[posted.length - 1]);
    expect(message).toEqual({
      type: MapWebViewMessageType.ROUTE_TO_MARKER,
      place: { name: "GS25 강남점", address: "서울특별시 강남구 테헤란로 1", lat: 37.4990, lng: 127.0276 },
    });
  });

  it("고른 마커는 크게 그리고, 다시 누르거나 닫으면 카드를 접는다", () => {
    window.__update(payloadWithMe({ markers: [ME, STORE] }));
    tapLastMarker();
    expect(element(".spot").style.width).toBe("40px");

    element("#poi-close").click();

    expect(element(".spot").style.width).toBe("30px");
    expect(element("#poi-card").className).not.toContain("visible");
  });

  it("화면이 넘긴 아래 여백만큼 띄우고, 붙는 시트 모양은 화면이 고른다", () => {
    window.__update(payloadWithMe({ markers: [ME, STORE], markerCardBottomInset: 214 }));
    tapLastMarker();
    expect(element("#poi-card").style.bottom).toBe("214px");
    expect(element("#poi-card").className).not.toContain("docked");

    window.__update(payloadWithMe({ markers: [ME, STORE], markerCardBottomInset: 62, isMarkerCardDocked: true }));
    expect(element("#poi-card").style.bottom).toBe("62px");
    expect(element("#poi-card").className).toContain("docked");
  });
});

function postedOf(type: MapWebViewMessageType): MapWebViewMessage[] {
  return posted.map(readMapMessage).filter((message: MapWebViewMessage) => message.type === type);
}

describe("지도 가운데 고르기", () => {
  it("켜면 처음 그릴 때 가운데 좌표와 도로명 주소를 알린다", () => {
    window.__update(payloadWithMe({ isCenterPickEnabled: true }));

    expect(postedOf(MapWebViewMessageType.CENTER_PICK)).toEqual([
      { type: MapWebViewMessageType.CENTER_PICK, center: { ...HERE, address: "서울 강남구 테헤란로 1" } },
    ]);
  });

  it("지도를 움직여 멈추면 새 가운데를 알리고, 같은 자리면 다시 알리지 않는다", () => {
    window.__update(payloadWithMe({ isCenterPickEnabled: true }));
    mapListeners.get("idle")?.();
    expect(postedOf(MapWebViewMessageType.CENTER_PICK)).toHaveLength(1);

    mapCenter = { lat: 37.5, lng: 127.03 };
    mapListeners.get("idle")?.();
    expect(postedOf(MapWebViewMessageType.CENTER_PICK)).toHaveLength(2);
  });

  it("도로명이 없으면 지번을, 변환에 실패하면 빈 주소를 알린다", () => {
    addressResults = [{ road_address: null, address: { address_name: "역삼동 1" } }];
    window.__update(payloadWithMe({ isCenterPickEnabled: true }));
    addressResults = [];
    mapCenter = { lat: 37.5, lng: 127.03 };
    mapListeners.get("idle")?.();

    const addresses: string[] = postedOf(MapWebViewMessageType.CENTER_PICK).map((message: MapWebViewMessage) =>
      message.type === MapWebViewMessageType.CENTER_PICK ? message.center.address : "?");
    expect(addresses).toEqual(["역삼동 1", ""]);
  });

  it("꺼져 있으면 주소를 묻지 않는다", () => {
    window.__update(payloadWithMe());
    mapListeners.get("idle")?.();

    expect(geocoded).toHaveLength(0);
  });
});

describe("현재 위치 주소", () => {
  it("켜면 현재 위치의 주소를 알리고, 30m 넘게 움직였을 때만 다시 알린다", () => {
    window.__update(payloadWithMe({ isPositionAddressEnabled: true }));
    window.__update(payloadWithMe({
      isPositionAddressEnabled: true,
      markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, { lat: HERE.lat + 0.0001, lng: HERE.lng })],
    }));
    expect(postedOf(MapWebViewMessageType.POSITION_ADDRESS)).toEqual([
      { type: MapWebViewMessageType.POSITION_ADDRESS, address: "서울 강남구 테헤란로 1" },
    ]);

    window.__update(payloadWithMe({
      isPositionAddressEnabled: true,
      markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, { lat: HERE.lat + 0.0005, lng: HERE.lng })],
    }));
    expect(postedOf(MapWebViewMessageType.POSITION_ADDRESS)).toHaveLength(2);
  });
});

describe("다른 경로와 시간 배지", () => {
  const SELECTED: LatLng[] = [HERE, { lat: 37.5001, lng: 127.0276 }];
  const OTHER: LatLng[] = [HERE, { lat: 37.4981, lng: 127.0300 }, { lat: 37.5001, lng: 127.0300 }];

  function badges(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>(".route-badge"));
  }

  it("고르지 않은 경로도 선으로 그리고 경로마다 배지를 붙인다 — 고른 경로 배지만 강조한다", () => {
    window.__update(payloadWithMe({
      markers: [], path: SELECTED, selectedRouteLabel: "14분",
      alternativeRoutes: [{ id: "r2", path: OTHER, label: "13분" }],
    }));

    expect(polylines.some((line: FakePolyline) => line.points.length === OTHER.length)).toBe(true);
    expect(badges().map((badge: HTMLElement) => `${badge.textContent}:${badge.className}`)).toEqual([
      "13분:route-badge", "14분:route-badge selected",
    ]);
  });

  it("배지는 경로 길이의 가운데에 놓는다", () => {
    window.__update(payloadWithMe({ markers: [], path: SELECTED, selectedRouteLabel: "14분" }));

    const badge: FakeOverlay | undefined = overlays.find((overlay: FakeOverlay) =>
      overlay.isAttached && overlay.content.className === "route-badge selected");
    expect(badge?.lat).toBeCloseTo((SELECTED[0].lat + SELECTED[1].lat) / 2, 6);
  });

  it("배지 글자가 없으면 배지를 붙이지 않는다", () => {
    window.__update(payloadWithMe({ markers: [], path: SELECTED }));

    expect(badges()).toHaveLength(0);
  });
});

describe("칩으로 시설 고르기", () => {
  const ME: MapMarker = makePositionMarker(MapMarkerType.CURRENT_LOCATION, HERE);
  const NEAR: MapMarker = { ...makePositionMarker(MapMarkerType.CCTV, { lat: 37.4985, lng: 127.0276 }), name: "가까운" };
  const FAR: MapMarker = { ...makePositionMarker(MapMarkerType.CCTV, { lat: 37.5020, lng: 127.0276 }), name: "먼" };

  function isCardVisible(): boolean {
    return document.querySelector("#poi-card")?.className.includes("visible") ?? false;
  }

  it("그 종류에서 현재 위치와 가장 가까운 시설을 고르고 지도를 그쪽으로 옮긴다", () => {
    window.__update(payloadWithMe({
      markers: [ME, FAR, NEAR], focusedMarkerType: { type: MapMarkerType.CCTV, requestId: 1 },
    }));

    expect(isCardVisible()).toBe(true);
    expect(pannedTo).toHaveLength(1);
    expect(pannedTo[0].lat).toBe(NEAR.lat);
  });

  it("같은 요청으로는 다시 고르지 않고, 요청 번호가 바뀌면 다시 고른다", () => {
    const focused: MapRenderPayload = payloadWithMe({
      markers: [ME, FAR, NEAR], focusedMarkerType: { type: MapMarkerType.CCTV, requestId: 1 },
    });
    window.__update(focused);
    window.__update(focused);
    expect(pannedTo).toHaveLength(1);

    window.__update({ ...focused, focusedMarkerType: { type: MapMarkerType.CCTV, requestId: 2 } });
    expect(pannedTo).toHaveLength(2);
  });

  it("그 종류 시설이 없으면 아무것도 고르지 않는다", () => {
    window.__update(payloadWithMe({
      markers: [ME, NEAR], focusedMarkerType: { type: MapMarkerType.STORE, requestId: 1 },
    }));

    expect(isCardVisible()).toBe(false);
    expect(pannedTo).toHaveLength(0);
  });
});
