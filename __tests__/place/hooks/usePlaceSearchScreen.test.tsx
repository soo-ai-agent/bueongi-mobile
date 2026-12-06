import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import type { NativeDestination } from "../../../src/common/types/types";
import { PlaceSearchStatus } from "../../../src/place/enums/placeSearch";
import { usePlaceSearchScreen } from "../../../src/place/hooks/usePlaceSearchScreen";
import type { PlaceSearchScreenState } from "../../../src/place/hooks/usePlaceSearchScreen";
import type { PlaceSearch } from "../../../src/place/hooks/usePlaceSearch";
import type { PlaceSelectionNavigation } from "../../../src/place/services/placeSelection";

const PLACE: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.55, lng: 126.97 };
const mockSelectSearchedPlace: jest.Mock<Promise<void>, []> = jest.fn(() => Promise.resolve());
const mockSearchNow: jest.Mock<void, []> = jest.fn();
const mockPlaceSearch: PlaceSearch = {
  results: [], searchStatus: PlaceSearchStatus.KEYWORD_TOO_SHORT, retry: () => {}, searchNow: mockSearchNow
};

jest.mock("../../../src/place/services/placeSelection", () => ({
  selectSearchedPlace: (): Promise<void> => mockSelectSearchedPlace(),
}));
jest.mock("../../../src/place/hooks/useRecentDestinations", () => ({
  useRecentDestinations: (): NativeDestination[] => [],
}));
jest.mock("../../../src/place/hooks/usePlaceSearch", () => ({
  usePlaceSearch: (): PlaceSearch => mockPlaceSearch,
}));

const navigation: PlaceSelectionNavigation = {
  goToRouteComparisonWithOrigin: () => {}, goToConfirmLocation: () => {}, goBack: () => {}
};
const seen: PlaceSearchScreenState[] = [];

function Host(): null {
  seen.push(usePlaceSearchScreen({ mode: PlaceSearchMode.SAVE_AS, savedPlaceId: "home", label: "집" }, navigation));
  return null;
}

describe("장소 검색 화면", () => {
  it("결과를 연달아 눌러도 한 번만 고르고, 키보드 검색 버튼은 바로 검색한다", async () => {
    const renderers: ReactTestRenderer[] = [];
    await act(async () => {
      renderers.push(create(<Host />));
    });
    const state: PlaceSearchScreenState = seen[seen.length - 1];

    await act(async () => {
      await Promise.all([state.selectPlace(PLACE), state.selectPlace(PLACE)]);
      state.submitKeyword();
    });

    expect(mockSelectSearchedPlace).toHaveBeenCalledTimes(1);
    expect(mockSearchNow).toHaveBeenCalledTimes(1);
    await act(async () => {
      renderers.forEach((renderer) => renderer.unmount());
    });
  });
});
