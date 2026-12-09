import { ConsentItemKey } from "../enums/consent";

export interface ConsentItem {
  key: ConsentItemKey;
  isRequired: boolean;
  label: string;
  subtitle: string;
}

export const CONSENT_ITEMS: ConsentItem[] = [
  {
    key: ConsentItemKey.TERMS,
    isRequired: true,
    label: "위치기반서비스 이용약관",
    subtitle: "부엉이 안심귀가를 쓰기 위한 기본 약관이에요.",
  },
  {
    key: ConsentItemKey.COLLECT,
    isRequired: true,
    label: "개인위치정보 수집·이용",
    subtitle: "길안내와 위치 공유 중에만 위치를 받아요.",
  },
  {
    key: ConsentItemKey.PROVIDE,
    isRequired: true,
    label: "개인위치정보를 내가 정한 보호자에게 제공",
    subtitle: "링크를 받은 사람에게 위치, 목적지, 남은 시간을 보여 줘요.",
  },
  {
    key: ConsentItemKey.ADS,
    isRequired: false,
    label: "맞춤 광고를 위한 정보 이용",
    subtitle: "동의하지 않아도 모든 기능을 쓸 수 있어요.",
  },
];
