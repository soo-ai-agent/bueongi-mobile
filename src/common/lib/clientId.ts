import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * 익명 사용자수 관측용 client-id — 웹 프론트와 같은 규약(`X-Client-Id`).
 * 무작위 값이라 개인정보를 담지 않고, 기기에 남겨 재방문을 셀 수 있게 한다.
 */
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
    // 저장소를 못 읽어도 관측이 앱을 막으면 안 된다.
  }
  const created: string = randomId();
  try {
    await AsyncStorage.setItem(CLIENT_ID_KEY, created);
  } catch {
    // 못 남겨도 이번 실행 동안은 같은 값이라 세션 단위 관측은 유지된다.
  }
  return created;
}

/** 익명 id. 여러 번 불러도 읽기는 한 번만 하고 같은 값을 준다. */
export function loadClientId(): Promise<string> {
  if (pending === null) {
    pending = readOrCreate();
  }
  return pending;
}
