export enum SavedPlaceFormMode {
  CLOSED = "CLOSED",
  ADD = "ADD",
  EDIT = "EDIT",
}

export const HOME_ICON: string = "🏠";
export const DEFAULT_SAVED_PLACE_ICON: string = "📍";

export const SAVED_PLACE_ICON_PRESETS: readonly string[] = [
  HOME_ICON, "🎓", "💼", "🏥", "🏋️", "☕", "🍚", "📚", "🏦", "🚇", "⛪", DEFAULT_SAVED_PLACE_ICON
];

export const SAVED_PLACE_ICON_MAX_LENGTH: number = 8;
export const SAVED_PLACE_LABEL_MAX_LENGTH: number = 12;

export enum SavedPlaceLabel {
  BACK = "뒤로 가기",
  BACK_ICON = "‹",
  TITLE = "저장한 장소",
  DESCRIPTION = "등록해 두면 목적지를 매번 검색하지 않아도 돼요. 이모지를 누르면 이름과 아이콘을 바꿀 수 있어요.",
  NOT_REGISTERED = "등록하려면 눌러 주세요",
  CLEAR_ICON = "🗑",
  CHEVRON = "›",
  ADD = "저장한 장소 추가",
  ADD_BUTTON = "＋ 새 장소 추가",
  ADD_FORM_TITLE = "새 장소 추가",
  ADD_FORM_SUBMIT = "추가",
  CANCEL = "취소",
  REMOVE = "삭제",
  SAVE = "저장",
  ICON_PLACEHOLDER = "이모지",
  LABEL_PLACEHOLDER = "이름 (예: 헬스장)",
}

export function editLabelOf(label: string): string {
  return `${label} 이름·이모지 수정`;
}

export function changeLabelOf(label: string): string {
  return `${label} 변경`;
}

export function registerLabelOf(label: string): string {
  return `${label} 등록하기`;
}

export function clearLabelOf(label: string): string {
  return `${label} 등록 해제`;
}

export function iconPresetLabelOf(icon: string): string {
  return `이모지 ${icon} 선택`;
}
