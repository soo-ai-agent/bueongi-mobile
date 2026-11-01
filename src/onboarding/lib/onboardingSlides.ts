import type { ComponentProps } from "react";
import type Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "../../common/lib/theme";

interface IntroPoint {
  icon: ComponentProps<typeof Ionicons>["name"];
  color: string;
  title: string;
  text: string;
}

export interface IntroSlide {
  icon: ComponentProps<typeof Ionicons>["name"] | "owl";
  title: string;
  description: string;
  points: IntroPoint[];
}

export const INTRO_SLIDES: IntroSlide[] = [
  {
    icon: "owl", title: "늦은 밤 귀갓길,\n부엉이가 함께해요", description: "가장 빠른 길보다,\n밝고 안전한 길로 안내해요.",
    points: []
  },
  {
    icon: "shield-checkmark-outline",
    title: "안전한 길,\n이렇게 찾아요",
    description: "믿을 수 있는 공공데이터로\n꼼꼼하게 따져 봐요.",
    points: [
      {
        icon: "videocam-outline", color: colors.blue, title: "길 주변을 살펴요",
        text: "CCTV, 가로등 같은 안전시설이 얼마나 있는지 세어 봐요."
      },
      {
        icon: "git-compare-outline", color: colors.amber, title: "여러 길을 비교해요", text: "같은 기준으로 점수를 매겨 더 안심되는 길을 골라요."
      },
      {
        icon: "checkmark-circle-outline", color: colors.primary, title: "이유까지 알려드려요", text: "경로 카드에서 바로 확인할 수 있어요."
      },
    ],
  },
  {
    icon: "location-outline", title: "보호자에게\n내 위치를 공유해요", description: "어디쯤 가는지, 언제 도착하는지\n소중한 사람이 볼 수 있어요.",
    points: []
  },
  {
    icon: "notifications-outline", title: "위급할 땐\n버튼 하나로", description: "112 신고도, 보호자 연락도\n망설임 없이 할 수 있어요.",
    points: []
  },
];
export const PERMISSION_STEP: number = INTRO_SLIDES.length;
export const GUARDIAN_STEP: number = INTRO_SLIDES.length + 1;
export const TOTAL_STEPS: number = INTRO_SLIDES.length + 2;

const permissionSlide: IntroSlide = {
  icon: "navigate-outline", title: "위치 권한을 켜 주세요", description: "지금 있는 곳부터 길 안내를 시작하고,\n가까운 파출소도 찾아드려요.",
  points: []
};

const guardianSlide: IntroSlide = {
  icon: "people-outline", title: "보호자 한 명을 등록해 주세요", description: "도착이 늦어질 때 번호를 찾을 필요 없이\n한 번에 알릴 수 있어요.",
  points: []
};

export function headerFor(step: number): IntroSlide {
  if (step < INTRO_SLIDES.length) {
    return INTRO_SLIDES[step];
  }
  if (step === PERMISSION_STEP) {
    return permissionSlide;
  }
  return guardianSlide;
}
