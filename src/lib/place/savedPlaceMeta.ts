import { SavedPlaceKey } from "../../enums/place/place";

/** 자주 가는 장소의 표시 메타 — 홈 바로가기 칩과 등록 화면이 공유한다(웹 SHORTCUT_META와 동일 구성). */
export const SAVED_PLACE_META: Record<
  SavedPlaceKey,
  { icon: string; label: string }
> = {
  [SavedPlaceKey.HOME]: { icon: "🏠", label: "집" },
  [SavedPlaceKey.SCHOOL]: { icon: "🎓", label: "학교" },
  [SavedPlaceKey.WORK]: { icon: "💼", label: "회사" },
};
