import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addSavedPlace, clearSelectedDestination, commitRecentDestination, EMPTY_PLACE, loadRecentDestinations,
  loadSavedPlaces, loadSelectedDestination, MAX_SAVED_PLACES, removeSavedPlace, setPlace, setSelectedDestination,
  updateSavedPlaceMeta
} from "../../../src/place/api/placeStorage";
import type { SavedPlacesOutcome } from "../../../src/place/api/placeStorage";
import { SavePlaceResult } from "../../../src/place/enums/place";
import type { SavedPlace } from "../../../src/place/types/place";
import type { NativeDestination } from "../../../src/common/types/types";

const V1_KEY: string = "bueongi-saved-places-v1";
const V2_KEY: string = "bueongi-saved-places-v2";
const PLACE: NativeDestination = { name: "집", address: "서울 강남구 역삼로", lat: 37.5, lng: 127.03 };

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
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

  it("옮겨 담기에 실패하면 구버전 키를 지우지 않아 다음 실행에서 다시 옮길 수 있다", async () => {
    await AsyncStorage.setItem(V1_KEY, JSON.stringify({ home: PLACE }));
    jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(new Error("저장 공간 부족"));

    await loadSavedPlaces();

    expect(await AsyncStorage.getItem(V1_KEY)).not.toBeNull();
    const reloaded: SavedPlace[] = await loadSavedPlaces();
    expect(reloaded[0].place).toEqual(PLACE);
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

  it("최대 개수를 채운 뒤에는 추가하지 않고 한도에 닿았다고 알린다", async () => {
    for (let count: number = (await loadSavedPlaces()).length; count < MAX_SAVED_PLACES; count += 1) {
      await addSavedPlace("📍", `장소 ${count}`);
    }

    const outcome: SavedPlacesOutcome = await addSavedPlace("📍", "한도 밖");

    expect(outcome.result).toBe(SavePlaceResult.LIMIT_REACHED);
    expect(outcome.savedPlaces).toHaveLength(MAX_SAVED_PLACES);
    expect(await loadSavedPlaces()).toHaveLength(MAX_SAVED_PLACES);
  });
});

describe("최근 목적지", () => {
  const GANGNAM_BRANCH: NativeDestination = { name: "스타벅스", address: "서울 강남구", lat: 37.5, lng: 127.03 };
  const MAPO_BRANCH: NativeDestination = { name: "스타벅스", address: "서울 마포구", lat: 37.55, lng: 126.9 };

  it("이름이 같아도 위치가 다른 장소는 따로 남긴다", async () => {
    await commitRecentDestination(GANGNAM_BRANCH);
    await commitRecentDestination(MAPO_BRANCH);

    expect(await loadRecentDestinations()).toEqual([MAPO_BRANCH, GANGNAM_BRANCH]);
  });

  it("같은 장소를 다시 고르면 한 번만 남기고 맨 앞으로 올린다", async () => {
    await commitRecentDestination(GANGNAM_BRANCH);
    await commitRecentDestination(MAPO_BRANCH);
    await commitRecentDestination(GANGNAM_BRANCH);

    expect(await loadRecentDestinations()).toEqual([GANGNAM_BRANCH, MAPO_BRANCH]);
  });
});

describe("선택한 목적지", () => {
  it("고른 적이 없으면 선택 없음이다", async () => {
    expect(await loadSelectedDestination()).toEqual({ isSelected: false });
  });

  it("고른 목적지를 그대로 돌려준다", async () => {
    await setSelectedDestination(PLACE);

    expect(await loadSelectedDestination()).toEqual({ isSelected: true, destination: PLACE });
  });

  it("지운 뒤에는 선택 없음이다", async () => {
    await setSelectedDestination(PLACE);
    await clearSelectedDestination();

    expect(await loadSelectedDestination()).toEqual({ isSelected: false });
  });

  it("저장된 값이 장소 모양이 아니면 선택 없음이다", async () => {
    await AsyncStorage.setItem("bueongi-selected-destination-v1", JSON.stringify({ name: "집" }));

    expect(await loadSelectedDestination()).toEqual({ isSelected: false });
  });
});
