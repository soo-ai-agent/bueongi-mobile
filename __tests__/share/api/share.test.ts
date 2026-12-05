import { AxiosError } from "axios";
import type { AxiosAdapter, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { httpClient } from "../../../src/common/api/httpClient";
import {
  createShare, endShare, getShareWatching, isShareExpired, saveShareRoute, ShareExpiredError, updateShareLocation
} from "../../../src/share/api/share";
import type { CreateShareResponse, ShareRoute } from "../../../src/share/types/share";
import { MapMarkerType } from "../../../src/common/enums/map";
import { RouteType } from "../../../src/common/enums/route";
import { ShareExpiresHours } from "../../../src/share/enums/share";

interface SentRequest {
  url: string;
  body: Record<string, unknown>;
}

const sent: SentRequest[] = [];
// 어댑터를 갈아 끼워 실제 네트워크 없이 요청 본문·상태 분기를 확인한다(끝나면 되돌린다).
const realAdapter: AxiosRequestConfig["adapter"] = httpClient.defaults.adapter;

function stubStatus(status: number, data: unknown = {}): void {
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    sent.push({
      url: config.url ?? "", body: JSON.parse(String(config.data ?? "{}")) as Record<string, unknown>
    });
    const response: AxiosResponse<unknown> = { status, statusText: "", data, headers: {}, config };
    const accepts: AxiosRequestConfig["validateStatus"] = config.validateStatus;
    if (!accepts || accepts(status)) {
      return response;
    }
    throw new AxiosError("failed", undefined, config, null, response);
  };
  httpClient.defaults.adapter = adapter;
}

afterEach(() => {
  httpClient.defaults.adapter = realAdapter;
  sent.length = 0;
});

describe("공유 세션 API", () => {
  it("생성 응답의 snake_case 를 앱 모델로 옮긴다", async () => {
    stubStatus(200, {
      token: "t1", owner_secret: "s1", share_url: "https://x/share/t1", expires_at: "2026-08-17T12:00:00Z"
    });
    const created: CreateShareResponse = await createShare(ShareExpiresHours.ONE, 1800);
    expect(created).toEqual({
      token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1", expiresAt: "2026-08-17T12:00:00Z"
    });
  });

  it("생성 요청은 만료 시간과 예상 도착 시간을 서버 이름으로 보낸다", async () => {
    stubStatus(200);
    await createShare(ShareExpiresHours.ONE, 1800);
    expect(sent[0].body).toEqual({ expires_in_hours: 1, eta_seconds: 1800 });
  });

  it("예상 도착 시간이 없으면 그 키를 아예 보내지 않는다", async () => {
    stubStatus(200);
    await createShare(ShareExpiresHours.ONE, 0);
    expect(sent[0].body).toEqual({ expires_in_hours: 1 });
  });

  it("위치 갱신 404 는 만료로 읽는다 — 백그라운드 작업이 이걸 보고 공유를 정리한다", async () => {
    stubStatus(404);
    await expect(
      updateShareLocation("t1", { lat: 37.5, lng: 127.03 }, "s1"),
    ).rejects.toBeInstanceOf(ShareExpiredError);
  });

  it("잔여 거리·시간이 없으면 그 키를 아예 보내지 않는다(백그라운드 전송 계약)", async () => {
    stubStatus(200);
    await updateShareLocation("t1", { lat: 37.5, lng: 127.03 }, "s1");
    expect(sent[0].body).toEqual({ lat: 37.5, lng: 127.03, owner_secret: "s1" });
  });

  it("잔여 값을 주면 함께 보낸다", async () => {
    stubStatus(200);
    await updateShareLocation("t1", { lat: 37.5, lng: 127.03 }, "s1", {
      remainingMeters: 800, remainingSeconds: 700
    });
    expect(sent[0].body).toEqual({
      lat: 37.5, lng: 127.03, owner_secret: "s1", remaining_meters: 800, remaining_seconds: 700
    });
  });

  it("좌표가 범위를 벗어나면 요청조차 보내지 않는다", async () => {
    stubStatus(200);
    await expect(updateShareLocation("t1", { lat: 91, lng: 127.03 }, "s1")).rejects.toThrow();
    expect(sent).toHaveLength(0);
  });

  it("종료는 404(이미 만료)도 성공으로 본다 — 종료는 멱등이다", async () => {
    stubStatus(404);
    await expect(endShare("t1", "s1")).resolves.toBeUndefined();
  });

  it("경로 등록은 서버 필드 이름(snake_case)으로 보낸다", async () => {
    stubStatus(200);
    const route: ShareRoute = {
      destination: { name: "집", address: "서울시", lat: 37.56, lng: 126.97 },
      path: [{ lat: 37.5, lng: 127.03 }, { lat: 37.56, lng: 126.97 }],
      safetySpotMarkers: [{
        type: MapMarkerType.CCTV, x: 1, y: 2, lat: 37.51, lng: 127.02, name: "CCTV", purpose: "생활방범",
        cameraCount: 2, address: "서울시", phone: ""
      }],
      type: RouteType.SAFE, totalDistanceMeters: 1200, totalTimeSeconds: 900
    };

    await saveShareRoute("t1", "s1", route);

    expect(sent[0].url).toBe("/share/t1/route");
    expect(sent[0].body).toEqual({
      owner_secret: "s1",
      destination: { name: "집", lat: 37.56, lng: 126.97 },
      path: [{ lat: 37.5, lng: 127.03 }, { lat: 37.56, lng: 126.97 }],
      markers: [{
        type: "cctv", lat: 37.51, lng: 127.02, x: 1, y: 2, name: "CCTV", purpose: "생활방범",
        camera_count: 2, address: "서울시", phone: ""
      }],
      total_distance_m: 1200,
      total_time_s: 900,
      type: "safe"
    });
  });

  it("경로 등록 404 는 만료로 읽는다", async () => {
    stubStatus(404);
    const route: ShareRoute = {
      destination: { name: "집", address: "", lat: 37.56, lng: 126.97 }, path: [], safetySpotMarkers: [],
      type: RouteType.SAFE, totalDistanceMeters: 0, totalTimeSeconds: 0
    };

    await expect(saveShareRoute("t1", "s1", route)).rejects.toBeInstanceOf(ShareExpiredError);
  });

  it("보호자 시청 조회는 실패하면 '보고 있지 않음'으로 답한다(거짓 안심 금지)", async () => {
    stubStatus(500);
    await expect(getShareWatching("t1", "s1")).resolves.toBe(false);
  });
});

describe("isShareExpired (저장된 공유의 만료 판정)", () => {
  const nowMs: number = Date.parse("2026-08-17T10:00:00Z");

  it("만료 시각이 지났으면 만료", () => {
    expect(isShareExpired({ expiresAt: "2026-08-17T09:59:00Z" }, nowMs)).toBe(true);
  });

  it("아직이면 유효", () => {
    expect(isShareExpired({ expiresAt: "2026-08-17T10:30:00Z" }, nowMs)).toBe(false);
  });

  it("만료 시각이 없는 구버전 저장분은 만료로 보지 않는다(하위호환)", () => {
    expect(isShareExpired({}, nowMs)).toBe(false);
  });
});
