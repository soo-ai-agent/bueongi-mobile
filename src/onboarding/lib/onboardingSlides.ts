import { IconName } from "../../common/enums/icon";

export interface IntroSlide {
  icon: IconName;
  title: string;
  description: string;
}

export const INTRO_SLIDES: IntroSlide[] = [
  {
    icon: IconName.SAFEHOUSE,
    title: "CCTV와 비상벨이 많은 길로",
    description: "안심·큰길·빠른 길 세 경로를 걸리는 시간과 주변 안전시설 수로 비교해 골라요.",
  },
  {
    icon: IconName.NAVIGATE,
    title: "부엉이가 집까지 같이 가요",
    description: "길 주변 시설을 지도에 보여 주고, 위급하면 112를 바로 누를 수 있어요.",
  },
  {
    icon: IconName.PEOPLE,
    title: "보호자는 링크로 지켜봐요",
    description: "앱 설치나 로그인 없이 내 위치와 남은 시간을 볼 수 있어요. 귀가 완료를 누르면 공유가 끝나요.",
  },
];

export const GUARDIAN_SLIDE: IntroSlide = {
  icon: IconName.PERSON,
  title: "보호자 한 명을 등록해 주세요",
  description: "도착이 늦어질 때 번호를 찾을 필요 없이 한 번에 알릴 수 있어요.",
};
