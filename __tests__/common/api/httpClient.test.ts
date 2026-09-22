import { AxiosError, type AxiosAdapter } from "axios";
import { ApiError, createHttpClient, isCanceledRequest } from "../../../src/common/api/httpClient";

/**
 * 서버가 준 응답을 흉내 내는 어댑터 — 실제 네트워크 없이 인터셉터 계약만 확인한다.
 * 실제 어댑터(XHR)처럼 validateStatus 를 스스로 판정해야 한다(통과하면 응답, 아니면 응답을 실은 오류).
 */
function respondWith(status: number, data: unknown): AxiosAdapter {
  return async (config) => {
    const response = {
      status, statusText: "", data, headers: {}, config
    };
    const accepts = config.validateStatus;
    if (!accepts || accepts(status)) {
      return response;
    }
    throw new AxiosError(`Request failed with status code ${status}`, undefined, config, null, response);
  };
}

describe("중앙 axios 클라이언트", () => {
  it("2xx 응답은 본문을 그대로 돌려준다", async () => {
    const client = createHttpClient({ adapter: respondWith(200, { serverStatus: "UP" }) });
    const response = await client.get("/api/app-info");
    expect(response.data).toEqual({ serverStatus: "UP" });
  });

  it("서버가 응답한 비2xx 는 상태 코드를 담은 ApiError 로 바뀐다", async () => {
    const client = createHttpClient({ adapter: respondWith(503, { message: "down" }) });
    await expect(client.get("/api/routes/safe-compare")).rejects.toBeInstanceOf(ApiError);
    await expect(client.get("/api/routes/safe-compare")).rejects.toMatchObject({ status: 503 });
  });

  it("네트워크 오류는 원본을 그대로 둔다 — 호출부가 서버 실패와 구분해야 한다", async () => {
    const offline: AxiosAdapter = async () => {
      throw new Error("Network Error");
    };
    const client = createHttpClient({ adapter: offline });
    await expect(client.get("/api/app-info")).rejects.not.toBeInstanceOf(ApiError);
  });

  it("validateStatus 를 열면 비2xx 도 응답으로 받아 상태를 직접 분기할 수 있다(공유 API 의 404)", async () => {
    const client = createHttpClient({ adapter: respondWith(404, {}) });
    const response = await client.post("/share/x/location", {}, { validateStatus: () => true });
    expect(response.status).toBe(404);
  });

  it("요청 취소는 실패가 아니라 정상 흐름으로 가려낸다", async () => {
    const controller = new AbortController();
    controller.abort();
    const client = createHttpClient({ adapter: respondWith(200, {}) });
    try {
      await client.get("/api/app-info", { signal: controller.signal });
      throw new Error("취소되지 않았다");
    } catch (error) {
      expect(isCanceledRequest(error)).toBe(true);
    }
  });
});
