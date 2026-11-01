import { AxiosError, type AxiosAdapter } from "axios";
import { ApiError, createHttpClient } from "../../../src/common/api/httpClient";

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
  it("서버가 응답한 비2xx 는 상태 코드를 담은 ApiError 로 바뀐다", async () => {
    const client = createHttpClient({ adapter: respondWith(503, { message: "down" }) });
    await expect(client.get("/api/routes")).rejects.toBeInstanceOf(ApiError);
    await expect(client.get("/api/routes")).rejects.toMatchObject({ status: 503 });
  });

  it("네트워크 오류는 원본을 그대로 둔다 — 호출부가 서버 실패와 구분해야 한다", async () => {
    const networkError: Error = new Error("Network Error");
    const offline: AxiosAdapter = async () => {
      throw networkError;
    };
    const client = createHttpClient({ adapter: offline });
    await expect(client.get("/api/app-info")).rejects.toBe(networkError);
  });
});
