import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadActiveShare, saveActiveShare } from "../../../src/share/api/shareStorage";
import { ActiveShareStatus } from "../../../src/share/enums/share";
import type { ActiveShareLoad, CreateShareResponse } from "../../../src/share/types/share";

const ACTIVE_SHARE_KEY: string = "bueongi-active-share-v1";
const HOUR_MS: number = 60 * 60 * 1000;

function shareEndingIn(offsetMs: number): CreateShareResponse {
  return {
    token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1",
    endsAt: new Date(Date.now() + offsetMs).toISOString()
  };
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("저장된 활성 공유 읽기", () => {
  it("저장된 것이 없으면 '없음'이다", async () => {
    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({ status: ActiveShareStatus.NONE });
  });

  it("만료 전이면 저장한 공유를 그대로 돌려준다", async () => {
    const share: CreateShareResponse = shareEndingIn(HOUR_MS);
    await saveActiveShare(share);

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({ status: ActiveShareStatus.ACTIVE, share });
  });

  it("만료 시각이 지났으면 '없음'이 아니라 '만료'다", async () => {
    await saveActiveShare(shareEndingIn(-HOUR_MS));

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({ status: ActiveShareStatus.TIME_OVER });
  });

  it("저장소를 읽지 못하면 '없음'이 아니라 '읽지 못함'이다", async () => {
    await saveActiveShare(shareEndingIn(HOUR_MS));
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({ status: ActiveShareStatus.BROKEN });
  });

  it("깨진 JSON 은 '읽지 못함'이다", async () => {
    await AsyncStorage.setItem(ACTIVE_SHARE_KEY, "{broken");

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({ status: ActiveShareStatus.BROKEN });
  });

  it("공유 모양이 아닌 값은 공유로 내주지 않는다", async () => {
    await AsyncStorage.setItem(ACTIVE_SHARE_KEY, JSON.stringify({ token: 1 }));

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({ status: ActiveShareStatus.BROKEN });
  });

  it("만료 시각 없이 저장된 옛 공유는 만료되지 않는 공유로 읽는다", async () => {
    await AsyncStorage.setItem(
      ACTIVE_SHARE_KEY,
      JSON.stringify({ token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1" }),
    );

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({
      status: ActiveShareStatus.ACTIVE,
      share: { token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1", endsAt: "" }
    });
  });

  it("옛 이름(expiresAt)으로 저장된 끝나는 시각도 그대로 읽는다", async () => {
    const endsAt: string = new Date(Date.now() + HOUR_MS).toISOString();
    await AsyncStorage.setItem(
      ACTIVE_SHARE_KEY,
      JSON.stringify({ token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1", expiresAt: endsAt }),
    );

    const loaded: ActiveShareLoad = await loadActiveShare();

    expect(loaded).toEqual({
      status: ActiveShareStatus.ACTIVE,
      share: { token: "t1", ownerSecret: "s1", shareUrl: "https://x/share/t1", endsAt }
    });
  });
});
