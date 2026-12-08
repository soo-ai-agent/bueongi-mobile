import * as Device from "expo-device";
import { Platform } from "react-native";

export function getClientPlatform(): string {
  if (Device.isDevice) {
    return `${Platform.OS}-app`;
  }
  return `${Platform.OS}-app-emulator`;
}
