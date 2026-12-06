import { AppInfoStatus, AppUpdateRequirement } from "../../../src/splash/enums/appInfo";
import { GpsRegion, StartupState } from "../../../src/splash/enums/startup";
import { judgeStartupState, startupResultOf } from "../../../src/splash/services/startup";
import type { AppInfoResult } from "../../../src/splash/types/appInfo";

function loaded(updateRequirement: AppUpdateRequirement, ipCountryCode: string): AppInfoResult {
  return { status: AppInfoStatus.SUCCESS, serverVersion: "1.0.0", updateRequirement, ipCountryCode };
}
const LOADING: AppInfoResult = { status: AppInfoStatus.LOADING };
const FAILED: AppInfoResult = { status: AppInfoStatus.FAILED };
const NONE: AppUpdateRequirement = AppUpdateRequirement.NONE;

describe("시작 상태 판정", () => {
  it.each<[string, AppInfoResult, GpsRegion, StartupState]>([
    ["서버 응답 대기", LOADING, GpsRegion.KOREA, StartupState.CONNECTING_SERVER],
    ["서버 접속 실패", FAILED, GpsRegion.KOREA, StartupState.SERVER_FAILED],
    ["위치 확인 중", loaded(NONE, "KR"), GpsRegion.CHECKING, StartupState.CHECKING_LOCATION],
    ["한국에서 준비 끝", loaded(NONE, "KR"), GpsRegion.KOREA, StartupState.PASSED],
    ["권장 업데이트는 통과", loaded(AppUpdateRequirement.RECOMMEND, "KR"), GpsRegion.KOREA, StartupState.PASSED],
    ["GPS가 해외", loaded(NONE, "KR"), GpsRegion.OUTSIDE_KOREA, StartupState.OUTSIDE_KOREA],
    ["권한이 없고 IP가 해외", loaded(NONE, "JP"), GpsRegion.NO_PERMISSION, StartupState.OUTSIDE_KOREA],
    ["서버에 못 닿아도 GPS가 해외면 해외", FAILED, GpsRegion.OUTSIDE_KOREA, StartupState.OUTSIDE_KOREA],
    ["강제 업데이트는 해외보다 먼저",
      loaded(AppUpdateRequirement.FORCE, "JP"), GpsRegion.OUTSIDE_KOREA, StartupState.UPDATE_REQUIRED],
  ])("%s", (_name, appInfo, gpsRegion, expected) => {
    expect(judgeStartupState(appInfo, gpsRegion)).toBe(expected);
  });
});

describe("시작 결과", () => {
  it("통과했고 업데이트 안내와 최소 노출 시간이 끝나야 준비된다", () => {
    expect(startupResultOf(StartupState.PASSED, GpsRegion.KOREA, true, true).isReady).toBe(true);
    expect(startupResultOf(StartupState.PASSED, GpsRegion.KOREA, false, true).isReady).toBe(false);
    expect(startupResultOf(StartupState.PASSED, GpsRegion.KOREA, true, false).isReady).toBe(false);
    expect(startupResultOf(StartupState.CHECKING_LOCATION, GpsRegion.CHECKING, true, true).isReady).toBe(false);
  });

  it("위치 권한이 없을 때만 권한을 묻는다", () => {
    expect(startupResultOf(StartupState.PASSED, GpsRegion.NO_PERMISSION, true, true).shouldAskLocation).toBe(true);
    expect(startupResultOf(StartupState.PASSED, GpsRegion.KOREA, true, true).shouldAskLocation).toBe(false);
  });
});
