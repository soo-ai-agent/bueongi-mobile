import { Platform } from "react-native";
import * as Device from "expo-device";
import { getClientPlatform } from "../../../src/common/lib/clientPlatform";

jest.mock("expo-device", () => ({ isDevice: true }));

describe("접속한 것이 무엇인지 밝히기 — 실기기와 가상기기가 로그에서 갈린다", () => {
  const mocked: { isDevice: boolean } = Device as { isDevice: boolean };

  it("실기기는 에뮬레이터 표시가 붙지 않는다", () => {
    mocked.isDevice = true;

    expect(getClientPlatform()).toBe(`${Platform.OS}-app`);
  });

  it("가상기기는 에뮬레이터로 표시된다", () => {
    mocked.isDevice = false;

    expect(getClientPlatform()).toBe(`${Platform.OS}-app-emulator`);
  });
});
