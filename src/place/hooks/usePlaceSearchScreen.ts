import { useEffect, useState } from "react";
import { PlaceResultMessages } from "../../common/enums/messages";
import { loadRecentDestinations, setSlotPlace, setSelectedDestination } from "../../common/lib/appData";
import { notify } from "../../common/lib/notify";
import { usePlaceSearch } from "./usePlaceSearch";
import { type LatLng, type NativeDestination } from "../../common/types/types";
import { SavePlaceResult } from "../../common/enums/store";

export interface PlaceSearchNavigation {
  goToRouteComparisonWithOrigin: (origin: LatLng) => void;
  goToConfirmLocation: (destination: NativeDestination) => void;
  goBack: () => void;
}

export interface PlaceSearchScreenState {
  keyword: string;
  trimmed: string;
  changeKeyword: (value: string) => void;
  placeholder: string;
  /** 자주 가는 장소 등록 모드에서만 채워진다 — 빈 문자열이면 일반 검색 모드. */
  saveLabel: string;
  results: NativeDestination[];
  recents: NativeDestination[];
  searching: boolean;
  problem: boolean;
  retry: () => void;
  selectPlace: (place: NativeDestination) => Promise<void>;
}

function buildPlaceholder(asOrigin: boolean, saveLabel: string): string {
  if (asOrigin) {
    return "출발지로 지정할 장소 검색";
  }
  if (saveLabel) {
    return `${saveLabel}(으)로 등록할 장소 검색`;
  }
  return "장소, 버스, 지하철역 검색";
}

export function usePlaceSearchScreen(
  // 저장 자리를 고른 진입에만 실린다. initialKeyword 는 이미 고른 곳을 고치러 들어올 때만 채워진다.
  params: {
    saveAs?: { slotId: string; label: string }; asOrigin: boolean; initialKeyword: string
  },
  navigation: PlaceSearchNavigation,
): PlaceSearchScreenState {
  const { saveAs, asOrigin, initialKeyword } = params;
  const saveLabel: string = saveAs ? saveAs.label : "";
  const [keyword, setKeyword] = useState(initialKeyword);

  /**
   * 고치러 들어오는 흐름에서는 검색 화면이 스택에 살아 있어 위 초기값이 다시 쓰이지 않는다
   * (경로 화면의 '변경'은 새로 여는 게 아니라 살아 있는 화면으로 되돌아간다).
   * 넘어온 검색어가 바뀌는 그 순간에만 맞춰 준다 — 화면이 완전히 닫히면 상태째 사라진다.
   */
  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  const changeKeyword = (value: string): void => {
    setKeyword(value);
  };
  const [recents, setRecents] = useState<NativeDestination[]>([]);
  const trimmed: string = keyword.trim();
  const { results, searching, problem, retry } = usePlaceSearch(keyword);

  useEffect(() => {
    let active: boolean = true;
    void loadRecentDestinations().then((loaded) => {
      if (active) {
        setRecents(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selectPlace = async (place: NativeDestination): Promise<void> => {
    if (asOrigin) {
      navigation.goToRouteComparisonWithOrigin({ lat: place.lat, lng: place.lng });
      return;
    }
    if (saveAs) {
      const { result } = await setSlotPlace(saveAs.slotId, place);
      if (result === SavePlaceResult.SAVED_NOT_PERSISTED) {
        notify.info(PlaceResultMessages.SAVE_FAILED);
      }
      navigation.goBack();
      return;
    }
    await setSelectedDestination(place);
    navigation.goToConfirmLocation(place);
  };

  return {
    keyword, trimmed, changeKeyword, placeholder: buildPlaceholder(asOrigin, saveLabel), saveLabel,
    results, recents, searching, problem, retry, selectPlace
  };
}
