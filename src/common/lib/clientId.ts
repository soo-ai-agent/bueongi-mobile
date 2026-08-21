import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * 익명 사용자수 관측용 client-id — 웹 프론트와 같은 규약(`X-Client-Id`).
 *
 * 무작위 값일 뿐 개인정보를 담지 않는다(이름·연락처·기기정보와 무관). 최초 1회 만들어
 * 기기에 남기고 이후 같은 값을 재사용해, 서버가 "고유 익명 사용자 수"와 재방문을 셀 수 있다.
 *
 * 저장이 안 되는 상황에서도 앱 실행 동안은 같은 값을 쓰도록 메모리에 들고 있는다.
 */
const CLIENT_ID_KEY: string = "bueongi_client_id";

let cached: string | null = null;

function randomId(): string {
  const head: string = Date.now().toString(36);
  const tail: string = Math.random().toString(36).slice(2, 10);
  return `${head}-${tail}`;
}

/** 저장된 익명 id 를 읽어 오고, 없으면 만들어 남긴다. 앱 시작 때 한 번 부른다. */
export async function loadClientId(): Promise<string> {
  if (cached !== null) {
    return cached;
  }
  try {
    const saved: string | null = await AsyncStorage.getItem(CLIENT_ID_KEY);
    if (saved !== null && saved.length > 0) {
      cached = saved;
      return saved;
    }
  } catch {
    // 저장소를 못 읽어도 관측이 앱을 막으면 안 된다 — 새로 만들어 이번 실행 동안 쓴다.
  }
  const created: string = randomId();
  cached = created;
  try {
    await AsyncStorage.setItem(CLIENT_ID_KEY, created);
  } catch {
    // 남기지 못해도 이번 실행 동안은 같은 값이라 세션 단위 관측은 유지된다.
  }
  return created;
}

/** 지금까지 확보한 익명 id. 아직 못 읽었으면 null — 그때는 헤더를 붙이지 않는다. */
export function currentClientId(): string | null {
  return cached;
}
