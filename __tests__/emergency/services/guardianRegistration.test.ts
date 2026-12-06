import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadGuardians, saveGuardians } from "../../../src/emergency/api/guardianStorage";
import { AddGuardianResult, GuardianLoadStatus, RemoveGuardianResult } from "../../../src/emergency/enums/emergency";
import { addGuardian, type AddGuardianOutcome } from "../../../src/emergency/services/guardianRegistration";
import { removeGuardian, type RemoveGuardianOutcome } from "../../../src/emergency/services/guardianRemoval";
import type { Guardian, GuardianLoad } from "../../../src/emergency/types/emergency";

const MOM: Guardian = { id: 1, name: "엄마", phone: "010-1234-5678" };
const DAD: Guardian = { id: 2, name: "아빠", phone: "010-2345-6789" };

function storageFailsToReadOnce(): void {
  jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveGuardians([MOM, DAD]);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("보호자 등록", () => {
  it("저장된 목록 뒤에 새 보호자를 붙여 저장한다", async () => {
    const outcome: AddGuardianOutcome = await addGuardian("언니", "010-3456-7890");
    const stored: GuardianLoad = await loadGuardians();

    expect(outcome.result).toBe(AddGuardianResult.ADDED);
    expect(stored).toMatchObject({ guardians: [MOM, DAD, { name: "언니", phone: "010-3456-7890" }] });
  });

  it("목록을 읽지 못했으면 등록하지 않는다 — 새 보호자 한 명으로 기존 보호자를 덮어쓰지 않는다", async () => {
    storageFailsToReadOnce();

    const outcome: AddGuardianOutcome = await addGuardian("언니", "010-3456-7890");
    const stored: GuardianLoad = await loadGuardians();

    expect(outcome).toEqual({ result: AddGuardianResult.LIST_UNREADABLE });
    expect(stored).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [MOM, DAD] });
  });

  it("최대 인원을 넘으면 등록하지 않는다", async () => {
    await addGuardian("언니", "010-3456-7890");

    const outcome: AddGuardianOutcome = await addGuardian("친구", "010-4567-8901");

    expect(outcome.result).toBe(AddGuardianResult.LIMIT_EXCEEDED);
  });
});

describe("보호자 삭제", () => {
  it("고른 보호자만 지워 저장한다", async () => {
    const outcome: RemoveGuardianOutcome = await removeGuardian(MOM.id);
    const stored: GuardianLoad = await loadGuardians();

    expect(outcome).toEqual({ result: RemoveGuardianResult.REMOVED, guardians: [DAD] });
    expect(stored).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [DAD] });
  });

  it("목록을 읽지 못했으면 지우지 않는다 — 빈 목록으로 남은 보호자까지 덮어쓰지 않는다", async () => {
    storageFailsToReadOnce();

    const outcome: RemoveGuardianOutcome = await removeGuardian(MOM.id);
    const stored: GuardianLoad = await loadGuardians();

    expect(outcome).toEqual({ result: RemoveGuardianResult.LIST_UNREADABLE });
    expect(stored).toEqual({ status: GuardianLoadStatus.LOADED, guardians: [MOM, DAD] });
  });
});
