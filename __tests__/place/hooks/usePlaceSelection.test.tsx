import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import type { NativeDestination } from "../../../src/common/types/types";
import { usePlaceSelection } from "../../../src/place/hooks/usePlaceSelection";
import type { PlaceSelectionNavigation } from "../../../src/place/services/placeSelection";

const PLACE: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.55, lng: 126.97 };
const mockSelectSearchedPlace: jest.Mock<Promise<void>, []> = jest.fn(() => Promise.resolve());

jest.mock("../../../src/place/services/placeSelection", () => ({
  selectSearchedPlace: (): Promise<void> => mockSelectSearchedPlace(),
}));

const navigation: PlaceSelectionNavigation = {
  goToRouteComparisonWithOrigin: () => {}, goToConfirmLocation: () => {}, goBack: () => {}
};
type SelectPlace = (place: NativeDestination) => Promise<void>;
const seen: SelectPlace[] = [];

function Host(): null {
  seen.push(usePlaceSelection({ mode: PlaceSearchMode.SAVE_AS, savedPlaceId: "home", label: "집" }, navigation));
  return null;
}

describe("검색한 장소 고르기", () => {
  it("결과를 연달아 눌러도 한 번만 고른다", async () => {
    const renderers: ReactTestRenderer[] = [];
    await act(async () => {
      renderers.push(create(<Host />));
    });
    const selectPlace: SelectPlace = seen[seen.length - 1];

    await act(async () => {
      await Promise.all([selectPlace(PLACE), selectPlace(PLACE)]);
    });

    expect(mockSelectSearchedPlace).toHaveBeenCalledTimes(1);
    await act(async () => {
      renderers.forEach((renderer) => renderer.unmount());
    });
  });
});
