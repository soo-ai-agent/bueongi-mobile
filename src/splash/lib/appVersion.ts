import Constants from "expo-constants";

export const APP_VERSION: string = Constants.expoConfig?.version ?? "";

export function isVersionBefore(version: string, target: string): boolean {
  const versionParts: number[] = getVersionNumbers(version);
  const targetParts: number[] = getVersionNumbers(target);
  if (versionParts.length === 0 || targetParts.length === 0) {
    return false;
  }

  const partCount: number = Math.max(versionParts.length, targetParts.length);
  for (let index: number = 0; index < partCount; index += 1) {
    const versionPart: number = getVersionPart(versionParts, index);
    const targetPart: number = getVersionPart(targetParts, index);
    if (versionPart < targetPart) {
      return true;
    }
    if (versionPart > targetPart) {
      return false;
    }
  }
  return false;
}

function getVersionPart(parts: number[], index: number): number {
  if (index < parts.length) {
    return parts[index];
  }
  return 0;
}

const VERSION_TAIL_START: RegExp = /[-+]/;

function getVersionNumbers(version: string): number[] {
  const trimmed: string = version.trim();
  const withoutTail: string = trimmed.split(VERSION_TAIL_START)[0];
  if (withoutTail === "") {
    return [];
  }

  const parts: string[] = withoutTail.split(".");
  const numbers: number[] = [];
  for (const part of parts) {
    const value: number = Number(part);
    const isValidPart: boolean = Number.isInteger(value) && value >= 0;
    if (!isValidPart) {
      return [];
    }
    numbers.push(value);
  }
  return numbers;
}
