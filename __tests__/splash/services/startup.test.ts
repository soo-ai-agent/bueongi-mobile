import { AppInfoStatus, AppUpdateRequirement } from "../../../src/splash/enums/appInfo";
import { GpsRegion, StartupStatus } from "../../../src/splash/enums/startup";
import { judgeStartup, needsLocationPermission } from "../../../src/splash/services/startup";
import type { AppInfoResult } from "../../../src/splash/types/appInfo";

function loaded(updateRequirement: AppUpdateRequirement, ipCountryCode: string): AppInfoResult {
  return { status: AppInfoStatus.SUCCESS, serverVersion: "1.0.0", updateRequirement, ipCountryCode };
}
const LOADING: AppInfoResult = { status: AppInfoStatus.LOADING };
const FAILED: AppInfoResult = { status: AppInfoStatus.FAILED };
const NONE: AppUpdateRequirement = AppUpdateRequirement.NONE;
const RECOMMEND: AppUpdateRequirement = AppUpdateRequirement.RECOMMEND;
const FORCE: AppUpdateRequirement = AppUpdateRequirement.FORCE;

describe("시작 판단", () => {
  it.each<[string, AppInfoResult, GpsRegion, boolean, boolean, StartupStatus]>([
    ["한국에서 확인이 모두 끝나면 준비된다", loaded(NONE, "KR"), GpsRegion.KOREA, true, true, StartupStatus.READY],
    ["권장 업데이트는 답한 뒤 준비된다", loaded(RECOMMEND, "KR"), GpsRegion.KOREA, true, true, StartupStatus.READY],
    ["GPS가 해외", loaded(NONE, "KR"), GpsRegion.OUTSIDE_KOREA, true, true, StartupStatus.OUTSIDE_KOREA],
    ["권한이 없고 IP가 해외", loaded(NONE, "JP"), GpsRegion.NO_PERMISSION, true, true, StartupStatus.OUTSIDE_KOREA],
    ["서버에 못 닿아도 GPS가 해외면 해외 안내만", FAILED, GpsRegion.OUTSIDE_KOREA, true, true, StartupStatus.OUTSIDE_KOREA],
    ["서버 접속 실패", FAILED, GpsRegion.KOREA, true, true, StartupStatus.SERVER_FAILED],
    ["최소 노출 시간 전에도 서버 접속 실패를 알린다", FAILED, GpsRegion.KOREA, true, false, StartupStatus.SERVER_FAILED],
    ["서버 응답 대기", LOADING, GpsRegion.KOREA, true, true, StartupStatus.WAITING],
    ["위치 확인 중", loaded(NONE, "KR"), GpsRegion.CHECKING, true, true, StartupStatus.WAITING],
    ["업데이트 안내에 답하기 전", loaded(FORCE, "KR"), GpsRegion.KOREA, false, true, StartupStatus.WAITING],
    ["최소 노출 시간 전", loaded(NONE, "KR"), GpsRegion.KOREA, true, false, StartupStatus.WAITING],
  ])("%s", (_name, appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone, status) => {
    expect(judgeStartup(appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone)).toBe(status);
  });

  it("위치 권한이 없을 때만 권한을 묻는다", () => {
    expect(needsLocationPermission(GpsRegion.NO_PERMISSION)).toBe(true);
    expect(needsLocationPermission(GpsRegion.KOREA)).toBe(false);
  });
});
