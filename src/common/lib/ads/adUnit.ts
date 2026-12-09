export function pickAdUnitId(realId: string, testId: string): string {
  if (__DEV__) {
    return testId;
  }
  return realId.trim();
}
