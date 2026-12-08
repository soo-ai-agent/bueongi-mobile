export function pickAdUnitId(configuredId: string, testId: string): string {
  if (__DEV__) {
    return testId;
  }
  return configuredId.trim();
}
