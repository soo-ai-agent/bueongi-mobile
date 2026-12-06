import AsyncStorage from "@react-native-async-storage/async-storage";
import { saveGuardians } from "../../../src/emergency/api/guardianStorage";
import { guardianLimitMessage, GuardianResultMessages } from "../../../src/emergency/enums/emergency";
import { MAX_GUARDIANS, registerGuardianWithNotice } from "../../../src/emergency/services/guardianRegistration";
import { notify } from "../../../src/common/lib/notify";
import type { Guardian } from "../../../src/emergency/types/emergency";

jest.mock("../../../src/common/lib/notify", () => ({ notify: { info: jest.fn() } }));

const MOM: Guardian = { id: 1, name: "엄마", phone: "010-1234-5678" };
const DAD: Guardian = { id: 2, name: "아빠", phone: "010-2345-6789" };
const SISTER: Guardian = { id: 3, name: "언니", phone: "010-3456-7890" };
const onRegistered: jest.Mock<void, [Guardian[]]> = jest.fn();

beforeEach(async () => {
  await AsyncStorage.clear();
  await saveGuardians([MOM, DAD]);
  jest.clearAllMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("보호자 등록과 안내", () => {
  it("입력이 틀리면 이유를 알리고 등록하지 않는다", async () => {
    await registerGuardianWithNotice("", "010-4567-8901", onRegistered);

    expect(notify.info).toHaveBeenCalledTimes(1);
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it("등록되면 새 목록을 넘기고 안내는 띄우지 않는다", async () => {
    await registerGuardianWithNotice("친구", "010-4567-8901", onRegistered);

    expect(onRegistered).toHaveBeenCalledWith([MOM, DAD, expect.objectContaining({ name: "친구" })]);
    expect(notify.info).not.toHaveBeenCalled();
  });

  it("저장하지 못했으면 새 목록을 넘기고 저장되지 않았다고 알린다", async () => {
    jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(new Error("disk"));

    await registerGuardianWithNotice("친구", "010-4567-8901", onRegistered);

    expect(onRegistered).toHaveBeenCalledTimes(1);
    expect(notify.info).toHaveBeenCalledWith(GuardianResultMessages.REGISTER_NOT_SAVED);
  });

  it("최대 인원이면 한도를 알리고 등록하지 않는다", async () => {
    await saveGuardians([MOM, DAD, SISTER]);

    await registerGuardianWithNotice("친구", "010-4567-8901", onRegistered);

    expect(notify.info).toHaveBeenCalledWith(guardianLimitMessage(MAX_GUARDIANS));
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it("목록을 읽지 못했으면 읽지 못했다고 알리고 등록하지 않는다", async () => {
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));

    await registerGuardianWithNotice("친구", "010-4567-8901", onRegistered);

    expect(notify.info).toHaveBeenCalledWith(GuardianResultMessages.LIST_UNREADABLE);
    expect(onRegistered).not.toHaveBeenCalled();
  });
});
