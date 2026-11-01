import AsyncStorage from "@react-native-async-storage/async-storage";

const CLIENT_ID_KEY: string = "bueongi_client_id";
let pending: Promise<string> | null = null;

export async function getClientId(): Promise<string | null> {
  return AsyncStorage.getItem(CLIENT_ID_KEY).catch(() => null);
}

export async function createClientId(): Promise<string> {
  const created: string = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(CLIENT_ID_KEY, created).catch(() => undefined);
  return created;
}

// 요청이 prepare 훅보다 먼저 발생하는 경우를 위한 조회·생성 경로입니다.
export function loadClientId(): Promise<string> {
  if (pending === null) {
    pending = getClientId().then((clientId) =>
      clientId !== null && clientId.length > 0 ? clientId : createClientId(),
    );
  }
  return pending;
}

