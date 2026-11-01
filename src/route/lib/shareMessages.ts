/** 보호자에게 보내는 공유 문자들 — "[부엉이 안심귀가]" 머리말을 여기서만 쓴다. */

export function composeLateArrivalMessage(destinationName: string, shareUrl: string): string {
  const where: string = destinationName.trim() || "목적지";
  const text: string = `[부엉이 안심귀가] ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url: string = shareUrl.trim();
  if (!url) {
    return text;
  }
  return `${text}\n${url}`;
}

export function composeArrivalMessage(destinationName: string): string {
  const where: string = destinationName.trim() || "목적지";
  return `[부엉이 안심귀가] ${where}에 안전하게 도착했습니다.`;
}
