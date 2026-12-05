import { Platform } from "react-native";
import * as Device from "expo-device";
import { clientPlatform } from "../../../src/common/lib/clientPlatform";

jest.mock("expo-device", () => ({ isDevice: true }));

/** 실기기와 가상기기가 로그에서 갈려야 한다 — 예전 구현은 둘 다 에뮬레이터로 찍혔다. */
describe("접속한 것이 무엇인지 밝히기", () => {
  const mocked: { isDevice: boolean } = Device as { isDevice: boolean };

  it("실기기는 에뮬레이터 표시가 붙지 않는다", () => {
    mocked.isDevice = true;

    expect(clientPlatform()).toBe(`${Platform.OS}-app`);
  });

  it("가상기기는 에뮬레이터로 표시된다", () => {
    mocked.isDevice = false;

    expect(clientPlatform()).toBe(`${Platform.OS}-app-emulator`);
  });
});
