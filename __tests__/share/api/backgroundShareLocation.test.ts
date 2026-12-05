import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LocationObject } from "expo-location";
import type { TaskManagerError, TaskManagerTaskExecutor } from "expo-task-manager";
import { defineBackgroundShareLocationTask } from "../../../src/share/api/backgroundShareLocation";
import { ShareExpiredError, ShareRejectedError } from "../../../src/share/api/share";
import { loadActiveShare, saveActiveShare } from "../../../src/share/api/shareStorage";
import { ActiveShareStatus } from "../../../src/share/enums/share";
import type { ActiveShareLoad, CreateShareResponse } from "../../../src/share/types/share";

interface LocationTaskData {
  locations?: LocationObject[];
}

const HOUR_MS: number = 60 * 60 * 1000;
const TASK_NAME: string = "bueongi-share-location";
const NOWHERE_TO_RUN: TaskManagerTaskExecutor<LocationTaskData> = () => Promise.resolve();
let mockTask: TaskManagerTaskExecutor<LocationTaskData> = NOWHERE_TO_RUN;
let mockIsTracking: boolean = true;
let mockSentTokens: string[] = [];
let mockSendFailures: Error[] = [];

jest.mock("expo-task-manager", () => ({
  defineTask: (_taskName: string, task: TaskManagerTaskExecutor<LocationTaskData>): void => {
    mockTask = task;
  },
}));
jest.mock("expo-location", () => ({
  hasStartedLocationUpdatesAsync: (): Promise<boolean> => Promise.resolve(mockIsTracking),
  stopLocationUpdatesAsync: (): Promise<void> => {
    mockIsTracking = false;
    return Promise.resolve();
  },
}));
jest.mock("../../../src/share/api/share", () => {
  const actual: typeof import("../../../src/share/api/share") =
    jest.requireActual<typeof import("../../../src/share/api/share")>("../../../src/share/api/share");
  return {
    ...actual,
    updateShareLocation: (token: string): Promise<void> => {
      mockSentTokens.push(token);
      const failure: Error | undefined = mockSendFailures.shift();
      if (failure) {
        return Promise.reject(failure);
      }
      return Promise.resolve();
    },
  };
});

const HERE: LocationObject = {
  coords: {
    latitude: 37.5, longitude: 127.03, altitude: null, accuracy: null, altitudeAccuracy: null, heading: null,
    speed: null
  },
  timestamp: 0
};

function shareExpiringIn(offsetMs: number): CreateShareResponse {
  return {
    token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1",
    expiresAt: new Date(Date.now() + offsetMs).toISOString()
  };
}

function osDeliversLocation(): Promise<unknown> {
  return mockTask({
    data: { locations: [HERE] }, error: null,
    executionInfo: { eventId: "e1", taskName: TASK_NAME }
  });
}

function osReportsError(error: TaskManagerError): Promise<unknown> {
  return mockTask({ data: {}, error, executionInfo: { eventId: "e1", taskName: TASK_NAME } });
}

async function storedShareStatus(): Promise<ActiveShareStatus> {
  const loaded: ActiveShareLoad = await loadActiveShare();
  return loaded.status;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  mockIsTracking = true;
  mockSentTokens = [];
  mockSendFailures = [];
  defineBackgroundShareLocationTask();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("백그라운드 위치 작업", () => {
  it("활성 공유가 있으면 그 공유로 위치를 보낸다", async () => {
    await saveActiveShare(shareExpiringIn(HOUR_MS));

    await osDeliversLocation();

    expect(mockSentTokens).toEqual(["t1"]);
    expect(mockIsTracking).toBe(true);
  });

  it("저장된 공유가 없으면 위치 추적을 멈춘다", async () => {
    await osDeliversLocation();

    expect(mockIsTracking).toBe(false);
  });

  it("저장소를 읽지 못했을 뿐이면 추적을 멈추지 않는다 — 다음 위치에서 다시 읽는다", async () => {
    await saveActiveShare(shareExpiringIn(HOUR_MS));
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));

    await osDeliversLocation();

    expect(mockIsTracking).toBe(true);
    expect(await storedShareStatus()).toBe(ActiveShareStatus.ACTIVE);
  });

  it("저장된 공유의 만료 시각이 지났으면 공유를 지우고 멈춘다", async () => {
    await saveActiveShare(shareExpiringIn(-HOUR_MS));

    await osDeliversLocation();

    expect(mockSentTokens).toEqual([]);
    expect(mockIsTracking).toBe(false);
    expect(await storedShareStatus()).toBe(ActiveShareStatus.NONE);
  });

  it("서버가 404 여도 만료 시각이 남았으면 공유를 지우지 않는다 — 화면이 돌아오면 새 링크로 이어 간다", async () => {
    await saveActiveShare(shareExpiringIn(HOUR_MS));
    mockSendFailures = [new ShareExpiredError()];

    await expect(osDeliversLocation()).rejects.toBeInstanceOf(ShareExpiredError);

    expect(mockIsTracking).toBe(true);
    expect(await storedShareStatus()).toBe(ActiveShareStatus.ACTIVE);
  });

  it("서버가 거절하면(권한 없음) 공유를 지우고 멈춘다", async () => {
    await saveActiveShare(shareExpiringIn(HOUR_MS));
    mockSendFailures = [new ShareRejectedError()];

    await expect(osDeliversLocation()).rejects.toBeInstanceOf(ShareRejectedError);

    expect(mockIsTracking).toBe(false);
    expect(await storedShareStatus()).toBe(ActiveShareStatus.NONE);
  });

  it("네트워크 실패를 삼키지 않고 던진다 — TaskManager 가 기록한다", async () => {
    await saveActiveShare(shareExpiringIn(HOUR_MS));
    mockSendFailures = [new Error("network")];

    await expect(osDeliversLocation()).rejects.toThrow("network");

    expect(mockIsTracking).toBe(true);
  });

  it("OS 가 알려 준 작업 오류를 삼키지 않고 던진다", async () => {
    await expect(osReportsError({ code: 1, message: "location unavailable" })).rejects.toThrow(
      "location unavailable",
    );
  });
});
