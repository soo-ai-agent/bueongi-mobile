import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import type { NativeDestination } from "../../../src/common/types/types";
import { usePlacePick } from "../../../src/place/hooks/usePlacePick";
import type { PlacePickNavigation } from "../../../src/place/services/placePick";

const PLACE: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.55, lng: 126.97 };
const mockSelectSearchedPlace: jest.Mock<Promise<void>, []> = jest.fn(() => Promise.resolve());

jest.mock("../../../src/place/services/placePick", () => ({
  pickSearchedPlace: (): Promise<void> => mockSelectSearchedPlace(),
}));

const navigation: PlacePickNavigation = {
  goToRouteCompareWithOrigin: () => {}, goToRouteCompare: () => {}, goToHomeSetup: () => {}
};
type SelectPlace = (place: NativeDestination) => Promise<void>;
const seen: SelectPlace[] = [];

function Host(): null {
  seen.push(usePlacePick({ mode: PlaceSearchMode.HOME }, navigation));
  return null;
}

describe("검색한 장소 고르기", () => {
  it("결과를 연달아 눌러도 한 번만 고른다", async () => {
    const renderers: ReactTestRenderer[] = [];
    await act(async () => {
      renderers.push(create(<Host />));
    });
    const pickPlace: SelectPlace = seen[seen.length - 1];

    await act(async () => {
      await Promise.all([pickPlace(PLACE), pickPlace(PLACE)]);
    });

    expect(mockSelectSearchedPlace).toHaveBeenCalledTimes(1);
    await act(async () => {
      renderers.forEach((renderer: ReactTestRenderer) => renderer.unmount());
    });
  });
});
