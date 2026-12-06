import type { ReactElement } from "react";
import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { notify } from "../../../src/common/lib/notify";
import type { RootStackParamList } from "../../../src/common/types/navigationTypes";
import { addSavedPlace, MAX_SAVED_PLACES } from "../../../src/place/services/savedPlaces";
import { PlaceResultMessages, savedPlaceLimitMessage } from "../../../src/place/enums/place";
import { SavedPlaceFormMode } from "../../../src/place/enums/savedPlaceForm";
import { useSavedPlaceChanges, type SavedPlaceChanges } from "../../../src/place/hooks/useSavedPlaceChanges";
import { useSavedPlaceForm, type SavedPlaceFormState } from "../../../src/place/hooks/useSavedPlaceForm";
import { useSavedPlaceList, type SavedPlaceList } from "../../../src/place/hooks/useSavedPlaceList";
import { savedPlaceRowsOf } from "../../../src/place/services/savedPlaceForm";
import type { SavedPlaceFormValue, SavedPlaceRow } from "../../../src/place/types/place";

interface SavedPlacesSectionState extends SavedPlaceChanges {
  rows: SavedPlaceRow[];
  form: SavedPlaceFormValue;
  openAddForm: () => void;
  changeFormLabel: (label: string) => void;
  reloadSavedPlaces: () => void;
}

const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

let mockSeen: SavedPlacesSectionState[] = [];

function SectionHost(): null {
  const savedPlaceList: SavedPlaceList = useSavedPlaceList();
  const savedPlaceForm: SavedPlaceFormState = useSavedPlaceForm();
  const changes: SavedPlaceChanges = useSavedPlaceChanges(savedPlaceList, savedPlaceForm);
  const { form, openAddForm, changeFormLabel }: SavedPlaceFormState = savedPlaceForm;
  const rows: SavedPlaceRow[] = savedPlaceRowsOf(savedPlaceList.savedPlaces, form);
  const { reloadSavedPlaces }: SavedPlaceList = savedPlaceList;
  mockSeen.push({ ...changes, rows, form, openAddForm, changeFormLabel, reloadSavedPlaces });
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
    expect(latest().rows.map((row: SavedPlaceRow) => row.savedPlace.label)).toEqual(["집", "헬스장"]);
  });

  it("폼을 연 사이에 한도가 찼으면 추가하지 않고 한도를 알린다", async () => {
    await openAddFormWithLabel("한도 밖");
    for (let count: number = 1; count < MAX_SAVED_PLACES; count += 1) {
      await addSavedPlace("📍", `장소 ${count}`);
    }

    await act(async () => {
      await latest().submitForm();
    });

    expect(latest().rows).toHaveLength(MAX_SAVED_PLACES);
    expect(infoSpy).toHaveBeenCalledWith(savedPlaceLimitMessage(MAX_SAVED_PLACES));
  });

  it("목록을 다 읽기 전에는 추가할 수 없다", async () => {
    await act(async () => {
      mounted.push(create(<SavedPlacesScreenHost />));
    });

    expect(mockSeen[0].canAdd).toBe(false);
    expect(latest().canAdd).toBe(true);
  });

  it("저장분을 읽지 못하면 칸을 보여 주지 않고 읽지 못했다고 알린다", async () => {
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("읽기 실패"));

    await act(async () => {
      mounted.push(create(<SavedPlacesScreenHost />));
    });

    expect(latest().rows).toEqual([]);
    expect(latest().canAdd).toBe(false);
    expect(infoSpy).toHaveBeenCalledWith(PlaceResultMessages.LIST_UNREADABLE);
  });

  it("읽지 못한 뒤 다시 시도해 읽히면 칸을 보여 준다", async () => {
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("읽기 실패"));
    await act(async () => {
      mounted.push(create(<SavedPlacesScreenHost />));
    });

    await act(async () => {
      latest().reloadSavedPlaces();
    });

    expect(latest().rows.map((row: SavedPlaceRow) => row.savedPlace.label)).toEqual(["집"]);
    expect(latest().canAdd).toBe(true);
  });

  it("저장하는 사이에 다른 칸의 수정 폼을 열었으면 그 폼은 닫지 않는다", async () => {
    await openAddFormWithLabel("헬스장");

    await act(async () => {
      const submitted: Promise<void> = latest().submitForm();
      latest().toggleEditForm(latest().rows[0]);
      await submitted;
    });

    expect(latest().form).toMatchObject({ mode: SavedPlaceFormMode.EDIT, savedPlaceId: "home" });
  });
});
