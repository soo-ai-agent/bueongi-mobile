import * as Location from "expo-location";

export async function isBackgroundShareGranted(): Promise<boolean> {
  try {
    const permission: Location.PermissionResponse = await Location.getBackgroundPermissionsAsync();
    return permission.status === Location.PermissionStatus.GRANTED;
  } catch {
    return false;
  }
}
