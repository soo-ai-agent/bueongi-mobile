import AsyncStorage from "@react-native-async-storage/async-storage";

export const NOT_STORED: string = "";

export async function readStored(key: string): Promise<string> {
  const raw: string | null = await AsyncStorage.getItem(key);
  return raw ?? NOT_STORED;
}

export function writeStored(key: string, value: string): Promise<void> {
  return AsyncStorage.setItem(key, value);
}

export function removeStored(key: string): Promise<void> {
  return AsyncStorage.removeItem(key);
}
