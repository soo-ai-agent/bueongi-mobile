import { AppInfoStatus, AppUpdateRequirement } from "../../../src/splash/enums/appInfo";
import { GpsRegion } from "../../../src/splash/enums/startup";
import { isBlockedOutsideKorea, isServerFailed, startupResultOf } from "../../../src/splash/services/startup";
import type { AppInfoResult } from "../../../src/splash/types/appInfo";

function loaded(updateRequirement: AppUpdateRequirement, ipCountryCode: string): AppInfoResult {
  return { status: AppInfoStatus.SUCCESS, serverVersion: "1.0.0", updateRequirement, ipCountryCode };
}
const LOADING: AppInfoResult = { status: AppInfoStatus.LOADING };
const FAILED: AppInfoResult = { status: AppInfoStatus.FAILED };
const NONE: AppUpdateRequirement = AppUpdateRequirement.NONE;

describe("해외 차단", () => {
  it.each<[string, AppInfoResult, GpsRegion, boolean]>([
    ["한국", loaded(NONE, "KR"), GpsRegion.KOREA, false],
    ["GPS가 해외", loaded(NONE, "KR"), GpsRegion.OUTSIDE_KOREA, true],
    ["권한이 없고 IP가 해외", loaded(NONE, "JP"), GpsRegion.NO_PERMISSION, true],
    ["서버에 못 닿아도 GPS가 해외면 해외", FAILED, GpsRegion.OUTSIDE_KOREA, true],
  ])("%s", (_name, appInfo, gpsRegion, expected) => {
    expect(isBlockedOutsideKorea(appInfo, gpsRegion)).toBe(expected);
  });
});

describe("서버 실패 안내", () => {
  it.each<[string, AppInfoResult, GpsRegion, boolean]>([
    ["서버 접속 실패", FAILED, GpsRegion.KOREA, true],
    ["서버 응답 대기", LOADING, GpsRegion.KOREA, false],
    ["해외 안내가 먼저", FAILED, GpsRegion.OUTSIDE_KOREA, false],
  ])("%s", (_name, appInfo, gpsRegion, expected) => {
    expect(isServerFailed(appInfo, gpsRegion)).toBe(expected);
  });
});

describe("시작 결과", () => {
  it.each<[string, AppInfoResult, GpsRegion, boolean, boolean, boolean]>([
    ["한국에서 확인이 모두 끝나면 준비된다", loaded(NONE, "KR"), GpsRegion.KOREA, true, true, true],
    ["권장 업데이트는 답한 뒤 준비된다", loaded(AppUpdateRequirement.RECOMMEND, "KR"), GpsRegion.KOREA, true, true, true],
    ["서버 응답 대기", LOADING, GpsRegion.KOREA, true, true, false],
    ["서버 접속 실패", FAILED, GpsRegion.KOREA, true, true, false],
    ["위치 확인 중", loaded(NONE, "KR"), GpsRegion.CHECKING, true, true, false],
    ["해외", loaded(NONE, "KR"), GpsRegion.OUTSIDE_KOREA, true, true, false],
    ["업데이트 안내에 답하기 전", loaded(AppUpdateRequirement.FORCE, "KR"), GpsRegion.KOREA, false, true, false],
    ["최소 노출 시간 전", loaded(NONE, "KR"), GpsRegion.KOREA, true, false, false],
  ])("%s", (_name, appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone, expected) => {
    expect(startupResultOf(appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone).isReady).toBe(expected);
  });

  it("위치 권한이 없을 때만 권한을 묻는다", () => {
    expect(startupResultOf(loaded(NONE, "KR"), GpsRegion.NO_PERMISSION, true, true).shouldAskLocation).toBe(true);
    expect(startupResultOf(loaded(NONE, "KR"), GpsRegion.KOREA, true, true).shouldAskLocation).toBe(false);
  });
});
