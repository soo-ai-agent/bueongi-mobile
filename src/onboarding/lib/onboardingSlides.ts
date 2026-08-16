import { colors } from "../../common/lib/theme";

export interface InfoPoint {
  emoji: string;
  color: string;
  title: string;
  text: string;
}

export interface InfoSlide {
  emoji: string;
  title: string;
  desc: string;
  // 설명만 있는 슬라이드에는 항목이 없다.
  points?: InfoPoint[];
}

export const infoSlides: InfoSlide[] = [
  {
    emoji: "🦉",
    title: "늦은 밤 귀갓길,\n부엉이가 함께해요",
    desc: "가장 빠른 길보다,\n밝고 안전한 길로 안내해요.",
  },
  {
    emoji: "🛡️",
    title: "안전한 길,\n이렇게 찾아요",
    desc: "믿을 수 있는 공공데이터로\n꼼꼼하게 따져 봐요.",
    points: [
      {
        emoji: "📹",
        color: colors.blue,
        title: "길 주변을 살펴요",
        text: "CCTV, 가로등 같은 안전시설이 얼마나 있는지 세어 봐요.",
      },
      {
        emoji: "🚦",
        color: colors.amber,
        title: "여러 길을 비교해요",
        text: "같은 기준으로 점수를 매겨 더 안심되는 길을 골라요.",
      },
      {
        emoji: "✅",
        color: colors.primary,
        title: "이유까지 알려드려요",
        text: "경로 카드에서 바로 확인할 수 있어요.",
      },
    ],
  },
  {
    emoji: "📍",
    title: "보호자에게\n내 위치를 공유해요",
    desc: "어디쯤 가는지, 언제 도착하는지\n소중한 사람이 볼 수 있어요.",
  },
  {
    emoji: "🔔",
    title: "위급할 땐\n버튼 하나로",
    desc: "112 신고도, 보호자 연락도\n망설임 없이 할 수 있어요.",
  },
];
export const PERMISSION_STEP: number = infoSlides.length;
export const GUARDIAN_STEP: number = infoSlides.length + 1;
export const TOTAL_STEPS: number = infoSlides.length + 2;


const permissionSlide: InfoSlide = {
  emoji: "🎯",
  title: "위치 권한을 켜 주세요",
  desc: "지금 있는 곳부터 길 안내를 시작하고,\n가까운 파출소도 찾아드려요.",
};

const guardianSlide: InfoSlide = {
  emoji: "🙋",
  title: "보호자 한 명을 등록해 주세요",
  desc: "도착이 늦어질 때 번호를 찾을 필요 없이\n한 번에 알릴 수 있어요.",
};

export function headerFor(step: number): InfoSlide {
  if (step <= infoSlides.length - 1) {
    return infoSlides[step];
  }
  if (step === PERMISSION_STEP) {
    return permissionSlide;
  }
  return guardianSlide;
}

