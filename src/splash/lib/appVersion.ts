import Constants from "expo-constants";

export const APP_VERSION: string = Constants.expoConfig?.version ?? "";

export function isVersionBefore(version: string, target: string): boolean {
  const versionParts: number[] = toVersionNumbers(version);
  const targetParts: number[] = toVersionNumbers(target);
  if (versionParts.length === 0 || targetParts.length === 0) {
    return false;
  }

  const partCount: number = Math.max(versionParts.length, targetParts.length);
  for (let i: number = 0; i < partCount; i += 1) {
    const versionPart: number = versionParts[i] ?? 0;
    const targetPart: number = targetParts[i] ?? 0;
    if (versionPart < targetPart) {
      return true;
    }
    if (versionPart > targetPart) {
      return false;
    }
  }
  return false;
}

const VERSION_SUFFIX_START: RegExp = /[-+]/;

function toVersionNumbers(version: string): number[] {
  const trimmed: string = version.trim().split(VERSION_SUFFIX_START)[0];
  if (trimmed === "") {
    return [];
  }
  const numbers: number[] = [];
  for (const part of trimmed.split(".")) {
    const value: number = Number(part);
    if (!Number.isInteger(value) || value < 0) {
      return [];
    }
    numbers.push(value);
  }
  return numbers;
}
