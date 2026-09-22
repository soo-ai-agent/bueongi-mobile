import AsyncStorage from "@react-native-async-storage/async-storage";

const CLIENT_ID_KEY: string = "bueongi_client_id";

let pending: Promise<string> | null = null;

function randomId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

async function readOrCreate(): Promise<string> {
  try {
    const saved: string | null = await AsyncStorage.getItem(CLIENT_ID_KEY);
    if (saved !== null && saved.length > 0) {
      return saved;
    }
  } catch {
  }
  const created: string = randomId();
  try {
    await AsyncStorage.setItem(CLIENT_ID_KEY, created);
  } catch {
  }
  return created;
}

export function loadClientId(): Promise<string> {
  if (pending === null) {
    pending = readOrCreate();
  }
  return pending;
}
