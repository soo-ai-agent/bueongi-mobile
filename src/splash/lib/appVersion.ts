import Constants from "expo-constants";

// expoConfig 는 임베드 설정이 없는 실행 형태에서 null 이 가능해 빈 문자열로 수렴한다.
export const APP_VERSION: string = Constants.expoConfig?.version ?? "";

