import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { httpClient } from "../../../src/common/api/httpClient";
import { requestSafeRoutes, RouteSearchUnavailableError } from "../../../src/route/api/routes";
import type { RouteRequestDto } from "../../../src/route/types/dto";

const realAdapter: typeof httpClient.defaults.adapter = httpClient.defaults.adapter;
const REQUEST: RouteRequestDto = { origin: { lat: 37.5, lng: 127.03 }, destination: { lat: 37.51, lng: 127.04 } };

afterEach(() => {
  httpClient.defaults.adapter = realAdapter;
});

describe("경로 검색 실패", () => {
  it("서버가 503 을 주면 검색 불가 오류로 바꾼다", async () => {
    httpClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const response: AxiosResponse = { status: 503, statusText: "", data: {}, headers: {}, config };
      throw new AxiosError("failed", undefined, config, null, response);
    };

    const signal: AbortSignal = new AbortController().signal;

    await expect(requestSafeRoutes(REQUEST, signal)).rejects.toBeInstanceOf(RouteSearchUnavailableError);
  });
});
