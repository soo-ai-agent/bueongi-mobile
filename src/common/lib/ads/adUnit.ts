export function resolveAdUnitId(configuredId: string, testId: string): string {
  if (__DEV__) {
    return testId;
  }
  return configuredId.trim();
}
