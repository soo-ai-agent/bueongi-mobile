import type { ImageSourcePropType } from "react-native";
import { IntroductionSlideKey } from "../enums/introductionSlide";

export interface IntroductionSlide {
  key: IntroductionSlideKey;
  image: ImageSourcePropType;
  imageLabel: string;
  title: string;
  description: string;
}

export const INTRODUCTION_SLIDES: IntroductionSlide[] = [
  {
    key: IntroductionSlideKey.ROUTES,
    image: require("../../../assets/intro-routes.png") as ImageSourcePropType,
    imageLabel: "경로 비교 화면. 안심 경로 15분이 추천으로 표시되어 있다",
    title: "CCTV와 비상벨이 많은 길로",
    description: "안심·큰길·빠른 길 세 경로를 걸리는 시간과 주변 안전시설 수로 비교해 골라요.",
  },
  {
    key: IntroductionSlideKey.GUIDE,
    image: require("../../../assets/intro-guide.png") as ImageSourcePropType,
    imageLabel: "길안내 화면. 부엉이 동행 중, 도착까지 약 9분",
    title: "부엉이가 집까지 같이 가요",
    description: "길 주변 시설을 지도에 보여 주고, 위급하면 112를 바로 누를 수 있어요.",
  },
  {
    key: IntroductionSlideKey.GUARDIAN,
    image: require("../../../assets/intro-guardian.png") as ImageSourcePropType,
    imageLabel: "보호자 화면. 약 9분 뒤 도착해요, 실시간",
    title: "보호자는 링크로 지켜봐요",
    description: "앱 설치나 로그인 없이 내 위치와 남은 시간을 볼 수 있어요. 귀가 완료를 누르면 공유가 끝나요.",
  },
];
