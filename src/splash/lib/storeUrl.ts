import { Platform } from "react-native";
import Constants from "expo-constants";

// TODO: iOS 스토어 등록 후 App Store 주소 추가
export function getStoreUrl(): string {
  if (Platform.OS !== "android") {
    return "";
  }
  const packageId: string = Constants.expoConfig?.android?.package ?? "";
  if (packageId === "") {
    return "";
  }
  return `market://details?id=${packageId}`;
}
