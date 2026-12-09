import { NOT_STORED, readStored, writeStored } from "./deviceStorage";

type ClientIdLoad = { isStarted: false } | { isStarted: true; clientId: Promise<string> };

const CLIENT_ID_KEY: string = "bueongi_client_id";
let clientIdLoad: ClientIdLoad = { isStarted: false };

function getEmptyClientId(): string {
  return NOT_STORED;
}

function skipSaveFailure(): void {}

function readStoredClientId(): Promise<string> {
  return readStored(CLIENT_ID_KEY).catch(getEmptyClientId);
}

async function makeClientId(): Promise<string> {
  const timePart: string = Date.now().toString(36);
  const randomPart: string = Math.random().toString(36).slice(2, 10);
  const created: string = `${timePart}-${randomPart}`;

  await writeStored(CLIENT_ID_KEY, created).catch(skipSaveFailure);
  return created;
}

async function readOrCreateClientId(): Promise<string> {
  const stored: string = await readStoredClientId();
  if (stored === NOT_STORED) {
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
