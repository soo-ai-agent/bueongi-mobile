import Constants from "expo-constants";

// expoConfig 는 임베드 설정이 없는 실행 형태에서 null 이 가능해 빈 문자열로 수렴한다.
export const APP_VERSION: string = Constants.expoConfig?.version ?? "";

/** "1.2.3" 이 "1.4.0" 보다 낮은가 — 버전 마디를 앞에서부터 숫자로 비교한다. 비교할 수 없으면(빈 값·숫자 아님) false. */
export function isVersionBefore(version: string, target: string): boolean {
  const versionParts: number[] = toVersionNumbers(version);
  const targetParts: number[] = toVersionNumbers(target);
  if (versionParts.length === 0 || targetParts.length === 0) {
    return false;
  }

  const partCount: number = Math.max(versionParts.length, targetParts.length);
  for (let i = 0; i < partCount; i += 1) {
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

function toVersionNumbers(version: string): number[] {
  const trimmed: string = version.trim();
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
