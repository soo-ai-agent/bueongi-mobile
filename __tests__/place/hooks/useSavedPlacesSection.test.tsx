import type { ReactElement } from "react";
import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { notify } from "../../../src/common/lib/notify";
import type { RootStackParamList } from "../../../src/common/types/navigationTypes";
import { addSavedPlace, loadSavedPlaces, MAX_SAVED_PLACES } from "../../../src/place/api/placeStorage";
import { savedPlaceLimitMessage } from "../../../src/place/enums/place";
import { useSavedPlacesSection } from "../../../src/place/hooks/useSavedPlacesSection";
import type { SavedPlacesSectionState } from "../../../src/place/hooks/useSavedPlacesSection";

const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

let mockSeen: SavedPlacesSectionState[] = [];

function SectionHost(): null {
  mockSeen.push(useSavedPlacesSection());
  return null;
}

function SavedPlacesScreenHost(): ReactElement {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="SavedPlaces" component={SectionHost} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function latest(): SavedPlacesSectionState {
  return mockSeen[mockSeen.length - 1];
}

async function openAddFormWithLabel(label: string): Promise<void> {
  await act(async () => {
    mounted.push(create(<SavedPlacesScreenHost />));
  });
  await act(async () => {
    latest().openAddForm();
  });
  await act(async () => {
    latest().changeFormLabel(label);
  });
}

let infoSpy: jest.SpyInstance<void, [message: string]>;

beforeEach(async () => {
  await AsyncStorage.clear();
  mockSeen = [];
  infoSpy = jest.spyOn(notify, "info").mockImplementation(() => {});
});

afterEach(() => {
  infoSpy.mockRestore();
});

const mounted: ReactTestRenderer[] = [];

afterEach(async () => {
  await act(async () => {
    mounted.splice(0).forEach((renderer) => renderer.unmount());
  });
});

describe("저장한 장소 추가", () => {
  it("추가 버튼을 연달아 눌러도 한 칸만 추가한다", async () => {
    await openAddFormWithLabel("헬스장");
    jest.mocked(AsyncStorage.setItem).mockClear();

    await act(async () => {
      const doubleTapped: SavedPlacesSectionState = latest();
      await Promise.all([doubleTapped.submitForm(), doubleTapped.submitForm()]);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    expect(latest().savedPlaces.map((savedPlace) => savedPlace.label)).toEqual(["집", "헬스장"]);
  });

  it("폼을 연 사이에 한도가 찼으면 추가하지 않고 한도를 알린다", async () => {
    await openAddFormWithLabel("한도 밖");
    for (let count: number = (await loadSavedPlaces()).length; count < MAX_SAVED_PLACES; count += 1) {
      await addSavedPlace("📍", `장소 ${count}`);
    }

    await act(async () => {
      await latest().submitForm();
    });

    expect(latest().savedPlaces).toHaveLength(MAX_SAVED_PLACES);
    expect(await loadSavedPlaces()).toHaveLength(MAX_SAVED_PLACES);
    expect(infoSpy).toHaveBeenCalledWith(savedPlaceLimitMessage(MAX_SAVED_PLACES));
  });
});
