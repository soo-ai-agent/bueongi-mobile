import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addSavedPlace, EMPTY_PLACE, loadSavedPlaces, removeSavedPlace, setPlace,
  updateSavedPlaceMeta
} from "../../../src/place/api/placeStorage";
import type { SavedPlacesOutcome } from "../../../src/place/api/placeStorage";
import type { Place, SavedPlace } from "../../../src/place/types/place";

const V1_KEY: string = "bueongi-saved-places-v1";
const V2_KEY: string = "bueongi-saved-places-v2";
const PLACE: Place = { name: "집", address: "서울 강남구 역삼로", lat: 37.5, lng: 127.03 };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("저장한 장소", () => {
  it("첫 실행은 집 한 칸만 준다 — 학교·회사는 기본 제공하지 않는다", async () => {
    const savedPlaces: SavedPlace[] = await loadSavedPlaces();
    expect(savedPlaces.map((savedPlace) => savedPlace.id)).toEqual(["home"]);
    expect(savedPlaces[0].place.address).toBe("");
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
    const savedPlaces: SavedPlace[] = await loadSavedPlaces();
    expect(savedPlaces.map((savedPlace) => savedPlace.id)).toEqual(["home", "school"]);
    expect(savedPlaces[0].place).toEqual(PLACE);
  });

  it("옮겨 담은 뒤에는 구버전 키를 남기지 않아 다음 실행에서 되살아나지 않는다", async () => {
    await AsyncStorage.setItem(V1_KEY, JSON.stringify({ home: PLACE }));

    await loadSavedPlaces();

    expect(await AsyncStorage.getItem(V1_KEY)).toBeNull();
    const reloaded: SavedPlace[] = await loadSavedPlaces();
    expect(reloaded.map((savedPlace) => savedPlace.id)).toEqual(["home"]);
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
    const savedPlaces: SavedPlace[] = await loadSavedPlaces();
    expect(savedPlaces.map((savedPlace) => savedPlace.id)).toEqual(["home"]);
  });

  it("사용자가 직접 추가한 칸은 비어 있어도 지우지 않는다", async () => {
    const added: SavedPlacesOutcome = await addSavedPlace("🏋️", "헬스장");
    expect(added.savedPlaces.map((savedPlace) => savedPlace.label)).toEqual(["집", "헬스장"]);
    const reloaded: SavedPlace[] = await loadSavedPlaces();
    expect(reloaded.map((savedPlace) => savedPlace.label)).toEqual(["집", "헬스장"]);
  });

  it("이름·이모지 수정은 고른 칸에만 적용된다", async () => {
    const savedPlaceId: string = (await addSavedPlace("📍", "학원")).savedPlaces[1].id;

    await updateSavedPlaceMeta(savedPlaceId, "📚", "독서실");

    expect(await loadSavedPlaces()).toMatchObject([
      { icon: "🏠", label: "집" }, { icon: "📚", label: "독서실" }
    ]);
  });

  it("장소 등록은 고른 칸에만 적용된다", async () => {
    const savedPlaceId: string = (await addSavedPlace("📍", "학원")).savedPlaces[1].id;

    await setPlace(savedPlaceId, { name: "학원", address: "서울 마포구", lat: 37.55, lng: 126.9 });

    const addresses: string[] = (await loadSavedPlaces()).map((savedPlace) => savedPlace.place.address);
    expect(addresses).toEqual(["", "서울 마포구"]);
  });

  it("장소를 해제하면 빈 칸으로 남는다", async () => {
    await setPlace("home", PLACE);

    await setPlace("home", EMPTY_PLACE);

    const saved: SavedPlace[] = await loadSavedPlaces();
    expect(saved.map((savedPlace) => savedPlace.id)).toEqual(["home"]);
    expect(saved[0].place.address).toBe("");
  });

  it("칸을 삭제하면 목록에서 사라진다", async () => {
    const added: SavedPlacesOutcome = await addSavedPlace("☕", "카페");
    await removeSavedPlace(added.savedPlaces[1].id);
    expect((await loadSavedPlaces()).map((savedPlace) => savedPlace.label)).toEqual(["집"]);
  });
});
