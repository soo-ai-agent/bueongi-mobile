import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addSavedPlaceSlot, loadSavedPlaceSlots, removeSavedPlaceSlot, setSlotPlace,
  updateSavedPlaceSlotMeta
} from "../../../src/place/api/placeStorage";

const V1_KEY = "bueongi-saved-places-v1";
const V2_KEY = "bueongi-saved-places-v2";
const PLACE = { name: "집", address: "서울 강남구 역삼로", lat: 37.5, lng: 127.03 };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("자주 가는 장소 슬롯", () => {
  it("첫 실행은 집 한 칸만 준다 — 학교·회사는 기본 제공하지 않는다", async () => {
    const slots = await loadSavedPlaceSlots();
    expect(slots.map((slot) => slot.id)).toEqual(["home"]);
    expect(slots[0].place.address).toBe("");
  });

  it("구버전 저장분에서 실제로 등록해 둔 칸만 살린다", async () => {
    await AsyncStorage.setItem(
      V1_KEY,
      JSON.stringify({
        home: PLACE,
        school: { name: "학교", address: "서울 관악구", lat: 37.46, lng: 126.95 },
        work: { name: "", address: "", lat: 0, lng: 0 },
      }),
    );
    const slots = await loadSavedPlaceSlots();
    expect(slots.map((slot) => slot.id)).toEqual(["home", "school"]);
    expect(slots[0].place).toEqual(PLACE);
    // 옮겨 담은 뒤에는 구버전 키를 남기지 않는다(다음 실행에서 되살아나지 않게).
    expect(await AsyncStorage.getItem(V1_KEY)).toBeNull();
  });

  it("기본 3칸 시절 저장분의 빈 학교·회사 칸은 걷어낸다", async () => {
    await AsyncStorage.setItem(
      V2_KEY,
      JSON.stringify([
        { id: "home", icon: "🏠", label: "집", place: PLACE },
        { id: "school", icon: "🎓", label: "학교", place: { name: "", address: "", lat: 0, lng: 0 } },
        { id: "work", icon: "💼", label: "회사", place: { name: "", address: "", lat: 0, lng: 0 } },
      ]),
    );
    const slots = await loadSavedPlaceSlots();
    expect(slots.map((slot) => slot.id)).toEqual(["home"]);
  });

  it("사용자가 직접 추가한 칸은 비어 있어도 지우지 않는다", async () => {
    const added = await addSavedPlaceSlot("🏋️", "헬스장");
    expect(added.slots.map((slot) => slot.label)).toEqual(["집", "헬스장"]);
    const reloaded = await loadSavedPlaceSlots();
    expect(reloaded.map((slot) => slot.label)).toEqual(["집", "헬스장"]);
  });

  it("이름·이모지 수정과 장소 등록·해제가 그 칸에만 적용된다", async () => {
    const added = await addSavedPlaceSlot("📍", "학원");
    const slotId = added.slots[1].id;

    await updateSavedPlaceSlotMeta(slotId, "📚", "독서실");
    await setSlotPlace(slotId, { name: "독서실", address: "서울 마포구", lat: 37.55, lng: 126.9 });
    const saved = await loadSavedPlaceSlots();
    expect(saved[1]).toMatchObject({ icon: "📚", label: "독서실" });
    expect(saved[1].place.address).toBe("서울 마포구");
    expect(saved[0].place.address).toBe("");

    await setSlotPlace(slotId);
    expect((await loadSavedPlaceSlots())[1].place.address).toBe("");
  });

  it("칸을 삭제하면 목록에서 사라진다", async () => {
    const added = await addSavedPlaceSlot("☕", "카페");
    await removeSavedPlaceSlot(added.slots[1].id);
    expect((await loadSavedPlaceSlots()).map((slot) => slot.label)).toEqual(["집"]);
  });
});
