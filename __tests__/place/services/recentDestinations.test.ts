import AsyncStorage from "@react-native-async-storage/async-storage";
import type { NativeDestination } from "../../../src/common/types/types";
import { loadRecentDestinations } from "../../../src/place/api/placeStorage";
import {
  commitRecentDestination, recentPlacesOf, visitedLabelOf
} from "../../../src/place/services/recentDestinations";

const GANGNAM: NativeDestination = { name: "강남역", address: "서울 강남구", lat: 37.498, lng: 127.028 };
const NOW: number = new Date(2026, 10, 6, 22, 30).getTime();

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("최근 목적지의 날짜", () => {
  it("같은 날이면 오늘, 하루 전이면 어제다", () => {
    expect(visitedLabelOf(new Date(2026, 10, 6, 0, 5).getTime(), NOW)).toBe("오늘");
    expect(visitedLabelOf(new Date(2026, 10, 5, 23, 59).getTime(), NOW)).toBe("어제");
  });

  it("그보다 전이면 월과 일을 적는다", () => {
    expect(visitedLabelOf(new Date(2026, 10, 2, 12).getTime(), NOW)).toBe("11월 2일");
  });

  it("기록 시각이 없는 예전 저장분은 날짜를 비운다", async () => {
    await AsyncStorage.setItem("bueongi-recent-destinations-v1", JSON.stringify([GANGNAM]));

    expect(recentPlacesOf(await loadRecentDestinations(), NOW)).toEqual([{ ...GANGNAM, visitedLabel: "" }]);
  });

  it("목적지를 기록하면 그 시각을 함께 남긴다", async () => {
    jest.spyOn(Date, "now").mockReturnValueOnce(NOW);

    await commitRecentDestination(GANGNAM);

    expect(await loadRecentDestinations()).toEqual([{ ...GANGNAM, visitedAt: NOW }]);
  });
});
