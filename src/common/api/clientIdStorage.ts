import AsyncStorage from "@react-native-async-storage/async-storage";

type ClientIdLoad = { isStarted: false } | { isStarted: true; clientId: Promise<string> };

const CLIENT_ID_KEY: string = "bueongi_client_id";
let clientIdLoad: ClientIdLoad = { isStarted: false };

function getEmptyClientId(): string {
  return "";
}

function ignoreSaveFailure(): void {}

async function readStoredClientId(): Promise<string> {
  const stored: string | null = await AsyncStorage.getItem(CLIENT_ID_KEY).catch(getEmptyClientId);
  return stored ?? "";
}

async function makeClientId(): Promise<string> {
  const timePart: string = Date.now().toString(36);
  const randomPart: string = Math.random().toString(36).slice(2, 10);
  const created: string = `${timePart}-${randomPart}`;

  await AsyncStorage.setItem(CLIENT_ID_KEY, created).catch(ignoreSaveFailure);
  return created;
}

async function readOrCreateClientId(): Promise<string> {
  const stored: string = await readStoredClientId();
  if (stored === "") {
    return makeClientId();
  }
  return stored;
}

export function loadClientId(): Promise<string> {
  if (clientIdLoad.isStarted) {
    return clientIdLoad.clientId;
  }

  const clientId: Promise<string> = readOrCreateClientId();
  clientIdLoad = { isStarted: true, clientId };
  return clientId;
}
