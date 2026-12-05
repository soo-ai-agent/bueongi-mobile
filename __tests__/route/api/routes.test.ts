import {
  AxiosError, type AxiosAdapter, type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig
} from "axios";
import { httpClient } from "../../../src/common/api/httpClient";
import { fetchSafeRoutes, RouteSearchUnavailableError } from "../../../src/route/api/routes";
import { MapMarkerType } from "../../../src/common/enums/map";
import { SafetyPreference } from "../../../src/route/enums/routeSearch";
import type { LatLng, NativeDestination, RouteOption } from "../../../src/common/types/types";

const realAdapter: AxiosRequestConfig["adapter"] = httpClient.defaults.adapter;
const sentBodies: unknown[] = [];

function stubRoutes(data: unknown): void {
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    sentBodies.push(JSON.parse(String(config.data)));
    return { status: 200, statusText: "", data, headers: {}, config };
  };
  httpClient.defaults.adapter = adapter;
}

afterEach(() => {
  httpClient.defaults.adapter = realAdapter;
  sentBodies.length = 0;
});

function markerDto(type: string, cameraCount: number | null = null): Record<string, unknown> {
  return {
    type, x: 0, y: 0, lat: 37.5, lng: 127.03, name: "", purpose: "", cameraCount,
    address: "", phone: ""
  };
}

const HERE: LatLng = { lat: 37.5, lng: 127.03 };
const THERE: NativeDestination = { lat: 37.51, lng: 127.04, name: "목적지", address: "서울시 어딘가" };

describe("경로 마커 좁히기", () => {
  it("앱이 그리는 종류만 남긴다 — 보행신호등은 앱에서 뺐다", async () => {
    stubRoutes([
      { id: "safe", type: "safe", markers: [markerDto("cctv"), markerDto("pedestrian_signal")] }
    ]);

    const routes: RouteOption[] = await fetchSafeRoutes(HERE, THERE);

    expect(routes[0].markers.map((marker) => marker.type)).toEqual([MapMarkerType.CCTV]);
  });

  it("카메라 대수가 없는 시설은 0 으로 내려 배지를 숨긴다", async () => {
    stubRoutes([{ id: "safe", type: "safe", markers: [markerDto("bell")] }]);

    const routes: RouteOption[] = await fetchSafeRoutes(HERE, THERE);

    expect(routes[0].markers[0].cameraCount).toBe(0);
  });
});

describe("경로 요청 본문", () => {
  it("목적지 이름·안전 성향·재탐색 여부를 주면 함께 보낸다", async () => {
    stubRoutes([]);

    await fetchSafeRoutes(HERE, THERE, {
      safetyPreference: SafetyPreference.SAFE, reroute: true
    });

    expect(sentBodies).toEqual([{
      origin: HERE, destination: { lat: THERE.lat, lng: THERE.lng, name: "목적지" },
      safetyPreference: "safe", reroute: true
    }]);
  });

  it("목적지 이름이 비고 성향·재탐색을 정하지 않으면 그 키를 아예 보내지 않는다", async () => {
    stubRoutes([]);

    await fetchSafeRoutes(HERE, { ...THERE, name: "" });

    expect(sentBodies).toEqual([{ origin: HERE, destination: { lat: THERE.lat, lng: THERE.lng } }]);
  });
});

describe("경로 검색 실패", () => {
  it("서버가 503 을 주면 검색 불가 오류로 바꾼다", async () => {
    httpClient.defaults.adapter = async (config) => {
      const response: AxiosResponse = { status: 503, statusText: "", data: {}, headers: {}, config };
      throw new AxiosError("failed", undefined, config, null, response);
    };

    await expect(fetchSafeRoutes(HERE, THERE)).rejects.toBeInstanceOf(RouteSearchUnavailableError);
  });
});
