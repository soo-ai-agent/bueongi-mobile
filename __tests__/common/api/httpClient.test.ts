import { AxiosError, type AxiosAdapter, type AxiosRequestConfig, type AxiosResponse } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { api, ApiError, httpClient, NO_CONFIG } from "../../../src/common/api/httpClient";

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

const realAdapter: AxiosRequestConfig["adapter"] = httpClient.defaults.adapter;

afterEach(() => {
  httpClient.defaults.adapter = realAdapter;
});

describe("중앙 axios 클라이언트", () => {
  it("서버가 응답한 비2xx 는 상태 코드를 담은 ApiError 로 바뀐다", async () => {
    httpClient.defaults.adapter = respondLikeXhrAdapter(503, { message: "down" });

    await expect(httpClient.get("/api/routes")).rejects.toBeInstanceOf(ApiError);
    await expect(httpClient.get("/api/routes")).rejects.toMatchObject({ status: 503 });
  });

  it("네트워크 오류는 원본을 그대로 둔다 — 호출부가 서버 실패와 구분해야 한다", async () => {
    const networkError: Error = new Error("Network Error");
    const offline: AxiosAdapter = async () => {
      throw networkError;
    };
    httpClient.defaults.adapter = offline;

    await expect(httpClient.get("/api/app-info")).rejects.toBe(networkError);
  });
});

describe("api (get/post/put/delete)", () => {
  const sentMethods: string[] = [];

  beforeEach(() => {
    httpClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      sentMethods.push(config.method ?? "");
      return { status: 200, statusText: "", data: { ok: true }, headers: {}, config };
    };
  });
  afterEach(() => {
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
