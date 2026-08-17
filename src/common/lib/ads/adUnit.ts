/**
 * 광고 단위 ID 결정 — 개발 빌드는 항상 테스트 단위, 배포 빌드는 설정된 실 단위만 쓴다.
 *
 * 개발 중 실 광고를 띄우면 두 가지가 어긋난다. ① 내 광고를 내가 눌러 무효 트래픽이 되고(정책 위반),
 * ② 에뮬레이터·개발 기기에는 실 광고 재고가 거의 없어 no-fill 로 비어 보인다(실측: 에뮬레이터에서
 * 홈 배너가 error-code-no-fill).
 * 배포 빌드에서 단위가 비어 있으면 빈 문자열을 돌려주고, 호출부는 지면 자체를 그리지 않는다
 * — 테스트 광고가 사용자에게 나가는 일은 없어야 한다.
 */
export function resolveAdUnitId(configuredId: string, testId: string): string {
  if (__DEV__) {
    return testId;
  }
  return configuredId.trim();
}
