import { Platform } from "react-native";
import Constants from "expo-constants";

/** 플레이 스토어 상세 주소 — 패키지 id 가 없는 실행 형태(웹 등)면 빈 값. iOS 는 스토어 등록 뒤 추가한다. */
export function storeUrl(): string {
  if (Platform.OS !== "android") {
    return "";
  }
  const packageId: string = Constants.expoConfig?.android?.package ?? "";
  if (packageId === "") {
    return "";
  }
  return `market://details?id=${packageId}`;
}
