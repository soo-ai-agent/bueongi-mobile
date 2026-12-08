import * as Device from "expo-device";
import { Platform } from "react-native";

export function clientPlatform(): string {
  return Device.isDevice ? `${Platform.OS}-app` : `${Platform.OS}-app-emulator`;
}
