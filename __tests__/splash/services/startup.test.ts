import { AppInfoStatus, AppUpdateRequirement } from "../../../src/splash/enums/appInfo";
import { GpsRegion } from "../../../src/splash/enums/startup";
import { getStartupResult, needsLocationPermission } from "../../../src/splash/services/startup";
import type { AppInfoResult } from "../../../src/splash/types/appInfo";

function loaded(updateRequirement: AppUpdateRequirement, ipCountryCode: string): AppInfoResult {
  return { status: AppInfoStatus.SUCCESS, updateRequirement, ipCountryCode };
}
const LOADING: AppInfoResult = { status: AppInfoStatus.LOADING };
const FAILED: AppInfoResult = { status: AppInfoStatus.FAILED };
const NONE: AppUpdateRequirement = AppUpdateRequirement.NONE;

describe("시작 판단", () => {
  it.each<[string, AppInfoResult, GpsRegion, boolean, boolean]>([
    ["한국", loaded(NONE, "KR"), GpsRegion.KOREA, false, false],
    ["GPS가 해외", loaded(NONE, "KR"), GpsRegion.OUTSIDE_KOREA, true, false],
    ["권한이 없고 IP가 해외", loaded(NONE, "JP"), GpsRegion.NO_PERMISSION, true, false],
    ["서버 접속 실패", FAILED, GpsRegion.KOREA, false, true],
    ["서버 응답 대기", LOADING, GpsRegion.KOREA, false, false],
    ["서버에 못 닿아도 GPS가 해외면 해외 안내만", FAILED, GpsRegion.OUTSIDE_KOREA, true, false],
  ])("%s", (
    _name: string, appInfo: AppInfoResult, gpsRegion: GpsRegion, isOutsideKorea: boolean, isServerFailed: boolean,
  ) => {
    expect(getStartupResult(appInfo, gpsRegion, true, true)).toMatchObject({ isOutsideKorea, isServerFailed });
  });

  it.each<[string, AppInfoResult, GpsRegion, boolean, boolean, boolean]>([
    ["한국에서 확인이 모두 끝나면 준비된다", loaded(NONE, "KR"), GpsRegion.KOREA, true, true, true],
    ["권장 업데이트는 답한 뒤 준비된다", loaded(AppUpdateRequirement.RECOMMEND, "KR"), GpsRegion.KOREA, true, true, true],
    ["서버 응답 대기", LOADING, GpsRegion.KOREA, true, true, false],
    ["서버 접속 실패", FAILED, GpsRegion.KOREA, true, true, false],
    ["위치 확인 중", loaded(NONE, "KR"), GpsRegion.CHECKING, true, true, false],
    ["해외", loaded(NONE, "KR"), GpsRegion.OUTSIDE_KOREA, true, true, false],
    ["업데이트 안내에 답하기 전", loaded(AppUpdateRequirement.FORCE, "KR"), GpsRegion.KOREA, false, true, false],
    ["최소 노출 시간 전", loaded(NONE, "KR"), GpsRegion.KOREA, true, false, false],
  ])("%s", (
    _name: string,
    appInfo: AppInfoResult,
    gpsRegion: GpsRegion,
    isUpdateCleared: boolean,
    isSplashDelayDone: boolean,
    isReady: boolean,
  ) => {
    expect(getStartupResult(appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone).isReady).toBe(isReady);
  });

  it("위치 권한이 없을 때만 권한을 묻는다", () => {
    expect(needsLocationPermission(GpsRegion.NO_PERMISSION)).toBe(true);
    expect(needsLocationPermission(GpsRegion.KOREA)).toBe(false);
  });
});
