import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadGuardians, saveGuardians } from "../../../src/emergency/api/guardianStorage";
import { GuardianLoadStatus } from "../../../src/emergency/enums/emergency";
import type { Guardian, GuardianLoad } from "../../../src/emergency/types/emergency";

const GUARDIANS_KEY: string = "bueongi-contacts-v1";
const MOM: Guardian = { id: 1, name: "엄마", phone: "010-1234-5678" };

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("저장된 보호자 읽기", () => {
  it("저장한 보호자를 그대로 돌려준다", async () => {
    await saveGuardians([MOM]);

    const loaded: GuardianLoad = await loadGuardians();

    expect(loaded).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [MOM] });
  });

  it("저장된 것이 없으면 빈 목록이다", async () => {
    const loaded: GuardianLoad = await loadGuardians();

    expect(loaded).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [] });
  });

  it("저장소를 읽지 못하면 빈 목록이 아니라 '읽지 못함'이다", async () => {
    await saveGuardians([MOM]);
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));

    const loaded: GuardianLoad = await loadGuardians();

    expect(loaded).toEqual({ status: GuardianLoadStatus.UNREADABLE });
  });

  it("깨진 JSON 은 되살릴 수 없으니 빈 목록으로 읽어 새로 등록할 수 있게 한다", async () => {
    await AsyncStorage.setItem(GUARDIANS_KEY, "[{broken");

    const loaded: GuardianLoad = await loadGuardians();

    expect(loaded).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [] });
  });

  it("보호자 모양이 아닌 값은 보호자로 내주지 않는다", async () => {
    await AsyncStorage.setItem(GUARDIANS_KEY, JSON.stringify([{ id: "1", name: "엄마" }]));

    const loaded: GuardianLoad = await loadGuardians();

    expect(loaded).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [] });
  });
});
