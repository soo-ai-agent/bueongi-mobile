import type { AxiosAdapter, InternalAxiosRequestConfig } from "axios";
import { httpClient } from "../../common/api/httpClient";
import { fetchSafeRoutes } from "./routes";
import { MapMarkerType } from "../../common/enums/map";

const realAdapter = httpClient.defaults.adapter;

function stubRoutes(data: unknown): void {
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => ({
    status: 200, statusText: "", data, headers: {}, config
  });
  httpClient.defaults.adapter = adapter;
}

afterEach(() => {
  httpClient.defaults.adapter = realAdapter;
});

function markerDto(type: string): Record<string, unknown> {
  return {
    type, x: 0, y: 0, lat: 37.5, lng: 127.03, name: null, purpose: null, cameraCount: null,
    address: null, phone: null
  };
}

const HERE = { lat: 37.5, lng: 127.03 };
const THERE = { lat: 37.51, lng: 127.04, name: "목적지", address: "서울시 어딘가" };

describe("경로 마커 좁히기", () => {
  it("앱이 그리는 종류만 남긴다 — 보행신호등은 앱에서 뺐다", async () => {
    stubRoutes([
      { id: "safe", type: "safe", markers: [markerDto("cctv"), markerDto("pedestrian_signal")] }
    ]);

    const routes = await fetchSafeRoutes(HERE, THERE);

    expect(routes[0].markers.map((marker) => marker.type)).toEqual([MapMarkerType.CCTV]);
  });

  it("빈 값은 화면 모델의 빈 값으로 채운다", async () => {
    stubRoutes([{ id: "safe", type: "safe", markers: [markerDto("bell")] }]);

    const routes = await fetchSafeRoutes(HERE, THERE);

    expect(routes[0].markers[0]).toMatchObject({
      type: MapMarkerType.BELL, name: "", purpose: "", cameraCount: 0, address: "", phone: ""
    });
  });
});
