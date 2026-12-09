import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  clearPickedDestination, loadPickedDestination, setPickedDestination
} from "../../../src/place/api/placeStorage";
import type { NativeDestination } from "../../../src/common/types/types";

const PLACE: NativeDestination = { name: "집", address: "서울 강남구 역삼로", lat: 37.5, lng: 127.03 };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("선택한 목적지", () => {
  it("고른 적이 없으면 선택 없음이다", async () => {
    expect(await loadPickedDestination()).toEqual({ isPicked: false });
  });

  it("고른 목적지를 그대로 돌려준다", async () => {
    await setPickedDestination(PLACE);

    expect(await loadPickedDestination()).toEqual({ isPicked: true, destination: PLACE });
  });

  it("지운 뒤에는 선택 없음이다", async () => {
    await setPickedDestination(PLACE);
    await clearPickedDestination();

    expect(await loadPickedDestination()).toEqual({ isPicked: false });
  });

  it("저장된 값이 장소 모양이 아니면 선택 없음이다", async () => {
    await AsyncStorage.setItem("bueongi-selected-destination-v1", JSON.stringify({ name: "집" }));

    expect(await loadPickedDestination()).toEqual({ isPicked: false });
  });
});
