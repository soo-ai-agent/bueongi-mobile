export enum SafetyFacilityLabel {
  CCTV = "CCTV",
  BELL = "안전 비상벨",
  STORE = "편의점",
  POLICE = "지구대·파출소",
  SAFEHOUSE = "여성안심지킴이집",
  LAMP = "가로등",
  SECURITY_LAMP = "보안등",
  NO_DATA = "—",
}

export function getSpotCountLabel(label: string, count: number): string {
  return `${label} ${count}개`;
}

export function getSpotNoDataLabel(label: string): string {
  return `${label} 정보 없음`;
}

export function getNoDataNote(labels: string[]): string {
  return `${labels.join(", ")} 정보가 없는 지역이라 비교에서 뺐어요`;
}
