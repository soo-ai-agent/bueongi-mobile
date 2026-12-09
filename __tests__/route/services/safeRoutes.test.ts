import type { AxiosAdapter, AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";
import { httpClient } from "../../../src/common/api/httpClient";
import { findSafeRoutes, type SafeRouteSearchOptions } from "../../../src/route/services/safeRoutes";
import { MapMarkerType } from "../../../src/common/enums/map";
import { RouteType } from "../../../src/common/enums/route";
import type { RouteMarkerResponseDto, SafeRouteResponseDto } from "../../../src/route/types/dto";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../../src/common/types/types";

const realAdapter: AxiosRequestConfig["adapter"] = httpClient.defaults.adapter;
const sentBodies: unknown[] = [];

function stubRoutes(data: SafeRouteResponseDto[]): void {
  const adapter: AxiosAdapter = async (configuration: InternalAxiosRequestConfig) => {
    sentBodies.push(JSON.parse(String(configuration.data)));
    return { status: 200, statusText: "", data, headers: {}, config: configuration };
  };
  httpClient.defaults.adapter = adapter;
}

afterEach(() => {
  httpClient.defaults.adapter = realAdapter;
  sentBodies.length = 0;
});

function markerDto(type: string): RouteMarkerResponseDto {
  return {
    type, x: 0, y: 0, lat: 37.5, lng: 127.03, name: "", purpose: "", cameraCount: null,
    address: "", phone: ""
  };
}

function safeRouteDto(markers: RouteMarkerResponseDto[]): SafeRouteResponseDto {
  return { id: "safe", name: "", time: "", dist: "", tags: [], type: RouteType.SAFE, markers };
}

const HERE: LatLng = { lat: 37.5, lng: 127.03 };
const THERE: NativeDestination = { lat: 37.51, lng: 127.04, name: "목적지", address: "서울시 어딘가" };
const SIGNAL: AbortSignal = new AbortController().signal;
const PLAIN_SEARCH: SafeRouteSearchOptions = { isSafeFirst: false, isReroute: false, signal: SIGNAL };

describe("경로 마커 좁히기", () => {
  it("앱이 그리는 종류만 남긴다 — 보행신호등은 앱에서 뺐다", async () => {
    stubRoutes([safeRouteDto([markerDto("cctv"), markerDto("pedestrian_signal")])]);

    const routes: RouteOption[] = await findSafeRoutes(HERE, THERE, PLAIN_SEARCH);

    expect(routes[0].markers.map((marker: RouteMarker) => marker.type)).toEqual([MapMarkerType.CCTV]);
  });

  it("카메라 대수가 없는 시설은 0 으로 내려 배지를 숨긴다", async () => {
    stubRoutes([safeRouteDto([markerDto("bell")])]);

    const routes: RouteOption[] = await findSafeRoutes(HERE, THERE, PLAIN_SEARCH);

    expect(routes[0].markers[0].cameraCount).toBe(0);
  });
});

describe("경로 요청 본문", () => {
  it("목적지 이름·안전 성향·재탐색 여부를 주면 함께 보낸다", async () => {
    stubRoutes([]);

    await findSafeRoutes(HERE, THERE, { isSafeFirst: true, isReroute: true, signal: SIGNAL });

    expect(sentBodies).toEqual([{
      origin: HERE, destination: { lat: THERE.lat, lng: THERE.lng, name: "목적지" },
      safetyPreference: "safe", reroute: true
    }]);
  });

  it("목적지 이름이 비고 성향·재탐색을 정하지 않으면 그 키를 아예 보내지 않는다", async () => {
    stubRoutes([]);

    await findSafeRoutes(HERE, { ...THERE, name: "" }, PLAIN_SEARCH);

    expect(sentBodies).toEqual([{ origin: HERE, destination: { lat: THERE.lat, lng: THERE.lng } }]);
  });
});
