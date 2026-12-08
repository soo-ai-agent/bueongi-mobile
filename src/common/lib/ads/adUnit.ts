export function pickAdUnitId(configuredId: string, testId: string): string {
  return __DEV__ ? testId : configuredId.trim();
}
