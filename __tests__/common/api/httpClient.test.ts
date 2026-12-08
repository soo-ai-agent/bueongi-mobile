import { AxiosError, type AxiosAdapter, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { api, ApiError, makeHttpClient, httpClient, NO_CONFIG } from "../../../src/common/api/httpClient";

function respondLikeXhrAdapter(status: number, data: unknown): AxiosAdapter {
  return async (config: InternalAxiosRequestConfig) => {
    const response: AxiosResponse = {
      status, statusText: "", data, headers: {}, config
    };
    const isStatusAccepted: AxiosRequestConfig["validateStatus"] = config.validateStatus;
    if (!isStatusAccepted || isStatusAccepted(status)) {
      return response;
    }
    throw new AxiosError(`Request failed with status code ${status}`, undefined, config, null, response);
  };
}

describe("중앙 axios 클라이언트", () => {
  it("서버가 응답한 비2xx 는 상태 코드를 담은 ApiError 로 바뀐다", async () => {
    const client: AxiosInstance = makeHttpClient({ adapter: respondLikeXhrAdapter(503, { message: "down" }) });
    await expect(client.get("/api/routes")).rejects.toBeInstanceOf(ApiError);
    await expect(client.get("/api/routes")).rejects.toMatchObject({ status: 503 });
  });

  it("네트워크 오류는 원본을 그대로 둔다 — 호출부가 서버 실패와 구분해야 한다", async () => {
    const networkError: Error = new Error("Network Error");
    const offline: AxiosAdapter = async () => {
      throw networkError;
    };
    const client: AxiosInstance = makeHttpClient({ adapter: offline });
    await expect(client.get("/api/app-info")).rejects.toBe(networkError);
  });
});

describe("api (get/post/put/delete)", () => {
  const realAdapter: AxiosRequestConfig["adapter"] = httpClient.defaults.adapter;
  const sentMethods: string[] = [];

  beforeEach(() => {
    httpClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      sentMethods.push(config.method ?? "");
      return { status: 200, statusText: "", data: { ok: true }, headers: {}, config };
    };
  });
  afterEach(() => {
    httpClient.defaults.adapter = realAdapter;
    sentMethods.length = 0;
  });

  it("메서드마다 맞는 요청을 보내고 응답 본문만 돌려준다", async () => {
    const bodies: unknown[] = [
      await api.get("/x", NO_CONFIG),
      await api.post("/x", {}, NO_CONFIG),
      await api.put("/x", {}, NO_CONFIG),
      await api.delete("/x", NO_CONFIG),
    ];

    expect(sentMethods).toEqual(["get", "post", "put", "delete"]);
    expect(bodies).toEqual([{ ok: true }, { ok: true }, { ok: true }, { ok: true }]);
  });
});
