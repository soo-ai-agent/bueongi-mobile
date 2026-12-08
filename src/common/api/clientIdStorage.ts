import AsyncStorage from "@react-native-async-storage/async-storage";

const CLIENT_ID_KEY: string = "bueongi_client_id";
let clientIdLoad: Promise<string> | undefined;

async function readStoredClientId(): Promise<string> {
  const stored: string | null = await AsyncStorage.getItem(CLIENT_ID_KEY).catch(() => null);
  return stored ?? "";
}

async function createClientId(): Promise<string> {
  const timePart: string = Date.now().toString(36);
  const randomPart: string = Math.random().toString(36).slice(2, 10);
  const created: string = `${timePart}-${randomPart}`;
  await AsyncStorage.setItem(CLIENT_ID_KEY, created).catch(() => undefined);
  return created;
}

async function readOrCreateClientId(): Promise<string> {
  const stored: string = await readStoredClientId();
  if (stored === "") {
    return createClientId();
  }
  return stored;
}

export function loadClientId(): Promise<string> {
  if (clientIdLoad === undefined) {
    clientIdLoad = readOrCreateClientId();
  }
  return clientIdLoad;
}
