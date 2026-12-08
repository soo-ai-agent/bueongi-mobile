import AsyncStorage from "@react-native-async-storage/async-storage";

const CLIENT_ID_KEY: string = "bueongi_client_id";
let pending: Promise<string> | undefined;

async function readStoredClientId(): Promise<string> {
  const stored: string | null = await AsyncStorage.getItem(CLIENT_ID_KEY).catch(() => null);
  return stored ?? "";
}

async function createClientId(): Promise<string> {
  const created: string = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(CLIENT_ID_KEY, created).catch(() => undefined);
  return created;
}

export function loadClientId(): Promise<string> {
  if (pending === undefined) {
    pending = readStoredClientId().then((stored: string) => (stored === "" ? createClientId() : stored));
  }
  return pending;
}
